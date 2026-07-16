// Central place for tax + shipping rules. Tweak these numbers to match your
// business; the cart, checkout and order totals all read from here so the
// storefront and the server always agree.

export const TAX_RATE = 0.08; // 8% sales tax applied to the subtotal.

export const FLAT_SHIPPING_CENTS = 599; // $5.99 standard shipping.
export const FREE_SHIPPING_THRESHOLD_CENTS = 7500; // Free shipping over $75.

export interface CartTotals {
  subtotalCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
}

export interface PricedLine {
  priceCents: number;
  quantity: number;
}

/**
 * The single source of truth for order totals. Called on the client for live
 * display AND on the server at checkout, so a tampered client price can never
 * change what is actually charged (the server recomputes from DB prices).
 */
export function computeTotals(lines: PricedLine[]): CartTotals {
  const subtotalCents = lines.reduce(
    (sum, l) => sum + l.priceCents * l.quantity,
    0,
  );

  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : FLAT_SHIPPING_CENTS;

  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + taxCents + shippingCents;

  return { subtotalCents, taxCents, shippingCents, totalCents };
}
