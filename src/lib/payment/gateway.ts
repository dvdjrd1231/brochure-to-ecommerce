// ---------------------------------------------------------------------------
// Payment gateway ADAPTER.
//
// The rest of the app only ever talks to this interface, never to a concrete
// provider. When your real gateway's API docs arrive, implement `PaymentGateway`
// in a new file (e.g. `acme.ts`), then swap the one line in `getGateway()`.
// Nothing else in the codebase has to change, and checkout stays fully on-site.
// ---------------------------------------------------------------------------

export interface CardDetails {
  /** Digits only; may contain spaces which are stripped by the gateway. */
  number: string;
  expMonth: number;
  expYear: number;
  cvc: string;
  name: string;
}

export interface ChargeRequest {
  amountCents: number;
  currency: string;
  card: CardDetails;
  /** Free-form data (order number, email) for reconciliation. */
  metadata?: Record<string, string>;
}

export interface ChargeResult {
  success: boolean;
  /** Gateway transaction id on success. */
  transactionId?: string;
  /** Human-readable reason on failure. */
  error?: string;
  /** Machine code, e.g. "card_declined", "invalid_card". */
  code?: string;
}

export interface PaymentGateway {
  readonly name: string;
  charge(req: ChargeRequest): Promise<ChargeResult>;
}

import { mockGateway } from "./mock";

/**
 * Returns the active gateway. Swap the return value here once the real
 * integration exists, e.g.:
 *
 *   return new AcmeGateway(process.env.ACME_SECRET_KEY!);
 */
export function getGateway(): PaymentGateway {
  return mockGateway;
}
