"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProductDTO } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { useCart } from "./CartProvider";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { add } = useCart();
  const soldOut = product.stock <= 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-gray-100"
      >
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-gray-900/80 px-2 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <p className="text-xs font-medium uppercase tracking-wide text-brand-600">
            {product.category}
          </p>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-gray-900 hover:underline">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 text-base font-bold text-gray-900">
          {formatMoney(product.priceCents, product.currency)}
        </p>

        <button
          type="button"
          disabled={soldOut}
          onClick={() =>
            add({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              currency: product.currency,
              imageUrl: product.imageUrl,
            })
          }
          className="mt-3 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
