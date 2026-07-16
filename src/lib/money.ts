// All prices live as integer cents in the database. These helpers are the ONLY
// place money is formatted or parsed, so behaviour stays consistent everywhere.

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/** Parse a user-typed price like "19.99" or "$1,299" into integer cents. */
export function parsePriceToCents(input: string | number): number {
  if (typeof input === "number") return Math.round(input * 100);
  const cleaned = input.replace(/[^0-9.]/g, "");
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

/** Cents -> a plain decimal string suitable for an <input> value, e.g. "19.99". */
export function centsToDecimalString(cents: number): string {
  return (cents / 100).toFixed(2);
}
