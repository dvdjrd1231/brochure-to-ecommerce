const STYLES: Record<string, string> = {
  PAID: "bg-green-100 text-green-800",
  PENDING: "bg-gray-100 text-gray-700",
  FAILED: "bg-red-100 text-red-800",
  FULFILLED: "bg-blue-100 text-blue-800",
  CANCELLED: "bg-gray-200 text-gray-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
        STYLES[status] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}
