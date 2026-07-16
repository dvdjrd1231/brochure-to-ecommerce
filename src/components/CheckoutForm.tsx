"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";

interface FieldErrors {
  [key: string]: string | undefined;
}

export function CheckoutForm() {
  const { items, totals, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    const fd = new FormData(e.currentTarget);
    const payload = {
      customer: {
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
      },
      shipping: {
        line1: String(fd.get("line1") || ""),
        line2: String(fd.get("line2") || ""),
        city: String(fd.get("city") || ""),
        state: String(fd.get("state") || ""),
        postalCode: String(fd.get("postalCode") || ""),
        country: String(fd.get("country") || ""),
      },
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
      card: {
        number: String(fd.get("cardNumber") || "").replace(/\s+/g, ""),
        expMonth: Number(fd.get("expMonth") || 0),
        expYear: Number(fd.get("expYear") || 0),
        cvc: String(fd.get("cvc") || ""),
        name: String(fd.get("cardName") || ""),
      },
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      // Success — empty the cart and go to the confirmation page.
      clear();
      router.push(`/order/${data.orderId}`);
    } catch {
      setFormError("Network error. Please check your connection and retry.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <a href="/" className="mt-3 inline-block text-brand-600 underline">
          Continue shopping
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <Section title="Contact">
          <Field name="name" label="Full name" error={fieldErrors["customer.name"]} autoComplete="name" />
          <Field name="email" label="Email" type="email" error={fieldErrors["customer.email"]} autoComplete="email" />
        </Section>

        <Section title="Shipping address">
          <Field name="line1" label="Address" error={fieldErrors["shipping.line1"]} autoComplete="address-line1" />
          <Field name="line2" label="Apartment, suite, etc. (optional)" required={false} autoComplete="address-line2" />
          <div className="grid grid-cols-2 gap-4">
            <Field name="city" label="City" error={fieldErrors["shipping.city"]} autoComplete="address-level2" />
            <Field name="state" label="State / Province" required={false} autoComplete="address-level1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field name="postalCode" label="Postal code" error={fieldErrors["shipping.postalCode"]} autoComplete="postal-code" />
            <Field name="country" label="Country" error={fieldErrors["shipping.country"]} autoComplete="country-name" defaultValue="United States" />
          </div>
        </Section>

        <Section title="Payment">
          <div className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">
            🔒 Test mode — use card <strong>4242 4242 4242 4242</strong>, any
            future expiry and any CVC. Card <strong>4000 0000 0000 0002</strong>{" "}
            simulates a decline. No card data is stored.
          </div>
          <Field
            name="cardName"
            label="Name on card"
            error={fieldErrors["card.name"]}
            autoComplete="cc-name"
          />
          <Field
            name="cardNumber"
            label="Card number"
            placeholder="4242 4242 4242 4242"
            error={fieldErrors["card"]}
            inputMode="numeric"
            autoComplete="cc-number"
          />
          <div className="grid grid-cols-3 gap-4">
            <Field name="expMonth" label="Month (MM)" placeholder="12" inputMode="numeric" autoComplete="cc-exp-month" />
            <Field name="expYear" label="Year (YYYY)" placeholder="2030" inputMode="numeric" autoComplete="cc-exp-year" />
            <Field name="cvc" label="CVC" placeholder="123" inputMode="numeric" autoComplete="cc-csc" />
          </div>
        </Section>

        {formError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {formError}
          </p>
        )}
      </div>

      {/* Order summary */}
      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 lg:sticky lg:top-24">
        <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
        <ul className="mb-4 space-y-3">
          {items.map((i) => (
            <li key={i.productId} className="flex items-center gap-3">
              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                <Image src={i.imageUrl} alt={i.name} fill sizes="48px" className="object-cover" />
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium leading-tight">{i.name}</p>
                <p className="text-gray-500">Qty {i.quantity}</p>
              </div>
              <p className="text-sm font-medium">
                {formatMoney(i.priceCents * i.quantity, i.currency)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-gray-100 pt-4 text-sm">
          <SummaryRow label="Subtotal" value={formatMoney(totals.subtotalCents)} />
          <SummaryRow label="Tax" value={formatMoney(totals.taxCents)} />
          <SummaryRow
            label="Shipping"
            value={totals.shippingCents === 0 ? "Free" : formatMoney(totals.shippingCents)}
          />
          <SummaryRow label="Total" value={formatMoney(totals.totalCents)} strong />
        </dl>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {submitting
            ? "Processing…"
            : `Pay ${formatMoney(totals.totalCents)}`}
        </button>
        <p className="mt-3 text-center text-xs text-gray-400">
          You will not be redirected off-site.
        </p>
      </aside>
    </form>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = true,
  error,
  ...rest
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
          error
            ? "border-red-400 focus:ring-red-200"
            : "border-gray-300 focus:border-brand-500 focus:ring-brand-200"
        }`}
        {...rest}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

function SummaryRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${
        strong ? "pt-1 text-base font-semibold text-gray-900" : "text-gray-600"
      }`}
    >
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
