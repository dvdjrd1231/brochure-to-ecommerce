import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order confirmed" };

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // The id is an unguessable cuid, so this page acts as the receipt link.
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) notFound();

  const shipping = order.shipping as {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
          ✓
        </div>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          Thank you, {order.customerName.split(" ")[0]}!
        </h1>
        <p className="mt-2 text-gray-600">
          Your order{" "}
          <span className="font-semibold text-gray-900">{order.number}</span> is
          confirmed. A receipt has been sent to{" "}
          <span className="font-medium">{order.email}</span>.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Order details</h2>
        <ul className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-3 text-sm">
              <span>
                {item.name}{" "}
                <span className="text-gray-400">× {item.quantity}</span>
              </span>
              <span className="font-medium">
                {formatMoney(item.priceCents * item.quantity, order.currency)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1 border-t border-gray-100 pt-4 text-sm">
          <Row label="Subtotal" value={formatMoney(order.subtotalCents, order.currency)} />
          <Row label="Tax" value={formatMoney(order.taxCents, order.currency)} />
          <Row
            label="Shipping"
            value={
              order.shippingCents === 0
                ? "Free"
                : formatMoney(order.shippingCents, order.currency)
            }
          />
          <Row label="Total paid" value={formatMoney(order.totalCents, order.currency)} strong />
        </dl>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
        <h2 className="mb-2 text-base font-semibold text-gray-900">
          Shipping to
        </h2>
        <p>{order.customerName}</p>
        <p>{shipping.line1}</p>
        {shipping.line2 && <p>{shipping.line2}</p>}
        <p>
          {shipping.city}
          {shipping.state ? `, ${shipping.state}` : ""} {shipping.postalCode}
        </p>
        <p>{shipping.country}</p>
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/"
          className="inline-block rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white transition hover:bg-gray-700"
        >
          Continue shopping
        </Link>
      </div>
    </div>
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
