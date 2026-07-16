"use client";

import { useMemo, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";

// Instant, client-side search. The full active catalogue is passed in from the
// server, then filtered in-memory as the user types, so results feel immediate
// and match partial words anywhere in the name, description or category.
// (A server-side /api/search endpoint also exists for large catalogues.)

export function Catalogue({ products }: { products: ProductDTO[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) if (p.category) set.add(p.category);
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      if (terms.length === 0) return true;
      const haystack = `${p.name} ${p.description} ${p.category ?? ""}`.toLowerCase();
      // Every term must appear somewhere (partial match) — "wire head" finds
      // "Aurora Wireless Headphones".
      return terms.every((t) => haystack.includes(t));
    });
  }, [products, query, activeCategory]);

  return (
    <div>
      <div className="sticky top-16 z-30 -mx-4 mb-6 border-b border-gray-200 bg-gray-50/95 px-4 py-4 backdrop-blur">
        <div className="relative mx-auto max-w-2xl">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </div>

        {categories.length > 0 && (
          <div className="mx-auto mt-3 flex max-w-2xl flex-wrap justify-center gap-2">
            <Chip
              active={activeCategory === null}
              onClick={() => setActiveCategory(null)}
            >
              All
            </Chip>
            {categories.map((c) => (
              <Chip
                key={c}
                active={activeCategory === c}
                onClick={() => setActiveCategory(c)}
              >
                {c}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No products match{" "}
          <span className="font-medium text-gray-900">
            {query ? `“${query}”` : "that filter"}
          </span>
          .
        </p>
      ) : (
        <>
          <p className="mb-4 text-sm text-gray-500">
            {filtered.length} product{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? "border-gray-900 bg-gray-900 text-white"
          : "border-gray-300 bg-white text-gray-600 hover:border-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

function SearchIcon() {
  return (
    <svg
      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
