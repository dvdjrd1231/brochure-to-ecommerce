"use client";

import { useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { useCart } from "./CartProvider";

export function AddToCartButton({ product }: { product: ProductDTO }) {
  const { add, open } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = product.stock <= 0;
  const max = Math.min(99, Math.max(1, product.stock));

  if (soldOut) {
    return (
      <button
        type="button"
        disabled
        className="w-full cursor-not-allowed rounded-xl bg-gray-300 px-6 py-3 font-semibold text-white"
      >
        Sold out
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex items-center rounded-xl border border-gray-300">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="px-4 py-3 text-lg text-gray-600 hover:text-gray-900"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-10 text-center font-medium">{qty}</span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(max, q + 1))}
          className="px-4 py-3 text-lg text-gray-600 hover:text-gray-900"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          add(
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              currency: product.currency,
              imageUrl: product.imageUrl,
            },
            qty,
          );
          open();
        }}
        className="flex-1 rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
      >
        Add to cart
      </button>
    </div>
  );
}
