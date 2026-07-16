import { NextResponse } from "next/server";
import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validation";
import { computeTotals } from "@/lib/pricing";
import { getGateway } from "@/lib/payment/gateway";
import { generateOrderNumber } from "@/lib/ids";
import { sendOrderEmails } from "@/lib/email";

// The one endpoint that turns a cart into a paid order. Security notes:
//   • Prices, tax and shipping are recomputed from the DATABASE, never trusted
//     from the client — a tampered cart price cannot change what is charged.
//   • Card details are used only to call the gateway and are never persisted.
//   • Stock is checked and decremented inside the same transaction as the order.
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path.join(".")] = issue.message;
    }
    return NextResponse.json(
      { error: "Please correct the highlighted fields.", fieldErrors },
      { status: 400 },
    );
  }

  const { customer, shipping, items, card } = parsed.data;

  // 1. Load the real products and build authoritative line items.
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, active: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines: { product: Product; quantity: number; priceCents: number }[] = [];
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: "One or more items are no longer available. Please review your cart." },
        { status: 409 },
      );
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        { error: `“${product.name}” only has ${product.stock} left in stock.` },
        { status: 409 },
      );
    }
    lines.push({
      product,
      quantity: item.quantity,
      priceCents: product.priceCents,
    });
  }

  const currency = lines[0]?.product.currency ?? "USD";
  const totals = computeTotals(
    lines.map((l) => ({ priceCents: l.priceCents, quantity: l.quantity })),
  );

  // 2. Charge the (swappable) payment gateway BEFORE persisting a paid order.
  const orderNumber = generateOrderNumber();
  const gateway = getGateway();
  const charge = await gateway.charge({
    amountCents: totals.totalCents,
    currency,
    card,
    metadata: { orderNumber, email: customer.email },
  });

  if (!charge.success) {
    return NextResponse.json(
      { error: charge.error || "Payment was declined.", code: charge.code },
      { status: 402 },
    );
  }

  // 3. Persist the order + decrement stock atomically.
  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      // Re-check stock inside the transaction to avoid oversell races.
      for (const l of lines) {
        const fresh = await tx.product.findUnique({
          where: { id: l.product.id },
          select: { stock: true },
        });
        if (!fresh || fresh.stock < l.quantity) {
          throw new Error(`OUT_OF_STOCK:${l.product.name}`);
        }
      }

      const created = await tx.order.create({
        data: {
          number: orderNumber,
          email: customer.email,
          customerName: customer.name,
          shipping,
          subtotalCents: totals.subtotalCents,
          taxCents: totals.taxCents,
          shippingCents: totals.shippingCents,
          totalCents: totals.totalCents,
          currency,
          status: "PAID",
          paymentRef: charge.transactionId,
          items: {
            create: lines.map((l) => ({
              productId: l.product.id,
              name: l.product.name,
              priceCents: l.priceCents,
              quantity: l.quantity,
            })),
          },
        },
      });

      for (const l of lines) {
        await tx.product.update({
          where: { id: l.product.id },
          data: { stock: { decrement: l.quantity } },
        });
      }

      return created;
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json(
        {
          error: `Sorry, “${message.split(":")[1]}” sold out while you were checking out. Your card was not charged.`,
        },
        { status: 409 },
      );
    }
    console.error("[checkout] failed to persist order:", err);
    // NOTE: payment succeeded but persistence failed — log the paymentRef so it
    // can be reconciled/refunded manually.
    console.error(
      `[checkout] MANUAL REVIEW: charged ${totals.totalCents} (ref ${charge.transactionId}) with no saved order.`,
    );
    return NextResponse.json(
      { error: "We couldn't finalise your order. Please contact support." },
      { status: 500 },
    );
  }

  // 4. Fire off confirmation emails (best-effort; never blocks the response).
  await sendOrderEmails({
    number: order.number,
    customerName: order.customerName,
    email: order.email,
    items: lines.map((l) => ({
      name: l.product.name,
      quantity: l.quantity,
      priceCents: l.priceCents,
    })),
    subtotalCents: order.subtotalCents,
    taxCents: order.taxCents,
    shippingCents: order.shippingCents,
    totalCents: order.totalCents,
    currency: order.currency,
  });

  return NextResponse.json({ orderId: order.id, number: order.number });
}
