"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";

export function CartDrawer() {
  const { items, totals, isOpen, close, setQuantity, remove } = useCart();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={close}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Shopping cart"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-lg font-semibold">Your cart</h2>
          <button
            type="button"
            onClick={close}
            className="rounded p-1 text-gray-400 hover:text-gray-900"
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-gray-500">
            <p>Your cart is empty.</p>
            <button
              type="button"
              onClick={close}
              className="text-brand-600 underline"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="text-sm font-medium leading-snug hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(item.productId)}
                        className="text-xs text-gray-400 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatMoney(item.priceCents, item.currency)}
                    </p>
                    <div className="mt-auto flex items-center gap-2">
                      <QtyButton
                        onClick={() =>
                          setQuantity(item.productId, item.quantity - 1)
                        }
                        label="Decrease quantity"
                      >
                        −
                      </QtyButton>
                      <span className="w-8 text-center text-sm">
                        {item.quantity}
                      </span>
                      <QtyButton
                        onClick={() =>
                          setQuantity(item.productId, item.quantity + 1)
                        }
                        label="Increase quantity"
                      >
                        +
                      </QtyButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-gray-200 px-5 py-4">
              <dl className="space-y-1 text-sm">
                <Row label="Subtotal" value={formatMoney(totals.subtotalCents)} />
                <Row label="Tax" value={formatMoney(totals.taxCents)} />
                <Row
                  label="Shipping"
                  value={
                    totals.shippingCents === 0
                      ? "Free"
                      : formatMoney(totals.shippingCents)
                  }
                />
                <Row
                  label="Total"
                  value={formatMoney(totals.totalCents)}
                  strong
                />
              </dl>
              <Link
                href="/checkout"
                onClick={close}
                className="mt-4 block rounded-xl bg-gray-900 px-4 py-3 text-center font-semibold text-white transition hover:bg-gray-700"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function QtyButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-gray-900"
    >
      {children}
    </button>
  );
}

function Row({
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
