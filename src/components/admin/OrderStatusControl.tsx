"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["PENDING", "PAID", "FULFILLED", "CANCELLED", "FAILED"];

export function OrderStatusControl({
  id,
  current,
}: {
  id: string;
  current: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [saving, setSaving] = useState(false);

  async function update(next: string) {
    setSaving(true);
    setStatus(next);
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setSaving(false);
    if (!res.ok) {
      setStatus(current);
      alert("Could not update order status.");
      return;
    }
    router.refresh();
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-gray-500">Status</span>
      <select
        value={status}
        disabled={saving}
        onChange={(e) => update(e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </label>
  );
}
