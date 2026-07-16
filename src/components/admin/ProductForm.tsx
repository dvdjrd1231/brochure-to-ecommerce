"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Product } from "@prisma/client";
import { parsePriceToCents, centsToDecimalString } from "@/lib/money";
import { slugify } from "@/lib/validation";

// Shared create/edit form. `product` is undefined for the "new" page.
export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(
    product ? centsToDecimalString(product.priceCents) : "",
  );
  const [currency, setCurrency] = useState(product?.currency ?? "USD");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [stock, setStock] = useState(String(product?.stock ?? 0));
  const [active, setActive] = useState(product?.active ?? true);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      priceCents: parsePriceToCents(price),
      currency: currency.trim().toUpperCase(),
      imageUrl: imageUrl.trim(),
      category: category.trim() || null,
      stock: Number.parseInt(stock, 10) || 0,
      active,
    };

    const url = isEdit
      ? `/api/admin/products/${product!.id}`
      : "/api/admin/products";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save the product.");
        setSaving(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
        <Text label="Name" value={name} onChange={onNameChange} required />
        <Text
          label="Slug (URL)"
          value={slug}
          onChange={(v) => {
            setSlugTouched(true);
            setSlug(v);
          }}
          hint="Lowercase letters, numbers and dashes. Used in the product URL."
          required
        />
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">
            Description
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <Text
            label="Price"
            value={price}
            onChange={setPrice}
            placeholder="19.99"
            inputMode="decimal"
            required
          />
          <Text label="Currency" value={currency} onChange={setCurrency} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Text label="Category" value={category} onChange={setCategory} required={false} />
          <Text label="Stock" value={stock} onChange={setStock} inputMode="numeric" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6">
          <Text label="Image URL" value={imageUrl} onChange={setImageUrl} required />
          <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">
                Image preview
              </div>
            )}
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4"
          />
          <span className="text-sm">
            <span className="font-medium">Active</span> — visible in the store
          </span>
        </label>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl bg-gray-900 px-4 py-2.5 font-semibold text-white transition hover:bg-gray-700 disabled:bg-gray-400"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="rounded-xl border border-gray-300 px-4 py-2.5 font-medium text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}

function Text({
  label,
  value,
  onChange,
  hint,
  required = false,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  required?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
        {...rest}
      />
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}
