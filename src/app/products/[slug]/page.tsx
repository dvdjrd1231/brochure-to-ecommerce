import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 150),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900"
      >
        ← Back to shop
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-gray-100">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="flex flex-col">
          {product.category && (
            <p className="text-sm font-medium uppercase tracking-wide text-brand-600">
              {product.category}
            </p>
          )}
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            {product.name}
          </h1>
          <p className="mt-4 text-2xl font-bold text-gray-900">
            {formatMoney(product.priceCents, product.currency)}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {product.stock > 0
              ? product.stock <= 10
                ? `Only ${product.stock} left in stock`
                : "In stock"
              : "Currently unavailable"}
          </p>

          <p className="mt-6 whitespace-pre-line leading-relaxed text-gray-700">
            {product.description}
          </p>

          <div className="mt-8">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
