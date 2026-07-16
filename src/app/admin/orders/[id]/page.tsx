import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
    <AdminShell>
      <Link
        href="/admin/orders"
        className="mb-4 inline-block text-sm text-gray-500 hover:text-gray-900"
      >
        ← Back to orders
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order {order.number}</h1>
          <p className="text-sm text-gray-500">
            Placed{" "}
            {order.createdAt.toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        <OrderStatusControl id={order.id} current={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 font-semibold">Items</h2>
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
            <Row label="Total" value={formatMoney(order.totalCents, order.currency)} strong />
          </dl>
          {order.paymentRef && (
            <p className="mt-4 text-xs text-gray-400">
              Payment reference: <code>{order.paymentRef}</code>
            </p>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm">
            <h2 className="mb-2 font-semibold">Customer</h2>
            <p>{order.customerName}</p>
            <p className="text-gray-500">{order.email}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm">
            <h2 className="mb-2 font-semibold">Shipping address</h2>
            <p>{shipping.line1}</p>
            {shipping.line2 && <p>{shipping.line2}</p>}
            <p>
              {shipping.city}
              {shipping.state ? `, ${shipping.state}` : ""} {shipping.postalCode}
            </p>
            <p>{shipping.country}</p>
          </div>
        </div>
      </div>
    </AdminShell>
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
