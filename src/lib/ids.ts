import { randomBytes } from "node:crypto";

// Human-friendly order number, e.g. "AC-8F3K2Q". Prefix comes from the store
// name. Uses crypto random + an unambiguous alphabet (no 0/O/1/I).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateOrderNumber(): string {
  const prefix = (process.env.NEXT_PUBLIC_STORE_NAME || "OR")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase()
    .padEnd(2, "R");

  const bytes = randomBytes(6);
  let body = "";
  for (let i = 0; i < 6; i++) {
    body += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `${prefix}-${body}`;
}
