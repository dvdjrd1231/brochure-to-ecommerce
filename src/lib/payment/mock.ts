import type {
  CardDetails,
  ChargeRequest,
  ChargeResult,
  PaymentGateway,
} from "./gateway";

// A self-contained sandbox gateway so the whole checkout flow works end-to-end
// before the real API docs arrive. It NEVER stores card data. Behaviour is
// deterministic so you can demo declines on purpose:
//
//   • Card number 4000 0000 0000 0002  -> declined
//   • Any other Luhn-valid test card    -> approved
//   • A number that fails the Luhn check -> invalid_card
//
// Test approval card: 4242 4242 4242 4242

const DECLINE_CARD = "4000000000000002";

function luhnValid(digits: string): boolean {
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

function validateCard(card: CardDetails): string | null {
  const number = card.number.replace(/\s+/g, "");
  if (!luhnValid(number)) return "The card number is invalid.";
  if (!card.cvc || !/^\d{3,4}$/.test(card.cvc)) return "The security code is invalid.";
  const now = new Date();
  const exp = new Date(card.expYear, card.expMonth); // first of month AFTER expiry
  if (Number.isNaN(exp.getTime()) || exp <= now) return "The card has expired.";
  if (!card.name.trim()) return "Cardholder name is required.";
  return null;
}

class MockGateway implements PaymentGateway {
  readonly name = "mock";

  async charge(req: ChargeRequest): Promise<ChargeResult> {
    // Simulate realistic network latency.
    await new Promise((r) => setTimeout(r, 600));

    if (req.amountCents <= 0) {
      return { success: false, error: "Invalid amount.", code: "invalid_amount" };
    }

    const validationError = validateCard(req.card);
    if (validationError) {
      return { success: false, error: validationError, code: "invalid_card" };
    }

    const number = req.card.number.replace(/\s+/g, "");
    if (number === DECLINE_CARD) {
      return {
        success: false,
        error: "Your card was declined. Please try another payment method.",
        code: "card_declined",
      };
    }

    // Approved. Return a fake but plausibly-formatted transaction id.
    const txn =
      "mock_" +
      req.amountCents.toString(36) +
      "_" +
      Math.abs(hashString(number + (req.metadata?.orderNumber ?? "")))
        .toString(36)
        .slice(0, 10);

    return { success: true, transactionId: txn };
  }
}

// Deterministic hash so the same inputs yield the same txn id (no Math.random).
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}

export const mockGateway = new MockGateway();
