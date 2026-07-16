import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { productInputSchema } from "@/lib/validation";

// PUT    /api/admin/products/:id -> update
// DELETE /api/admin/products/:id -> delete (or retire if it has order history)

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ product });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "A product with that slug already exists." },
          { status: 409 },
        );
      }
    }
    console.error("[admin/products] update failed:", err);
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // If the product appears in past orders, we retire it (active=false) instead
  // of deleting, so order history stays intact.
  const orderCount = await prisma.orderItem.count({ where: { productId: id } });

  try {
    if (orderCount > 0) {
      await prisma.product.update({ where: { id }, data: { active: false } });
      return NextResponse.json({ retired: true });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    console.error("[admin/products] delete failed:", err);
    return NextResponse.json({ error: "Could not delete product." }, { status: 500 });
  }
}
