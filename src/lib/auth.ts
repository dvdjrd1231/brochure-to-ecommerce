import { SignJWT, jwtVerify } from "jose";

// Lightweight admin auth: a single shared password (ADMIN_PASSWORD) unlocks an
// httpOnly, signed session cookie. Good enough for a single-operator store and
// easy to later swap for a full user table. The cookie is verified in
// middleware (edge runtime), so we use `jose`, which is edge-compatible.

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL = "7d";

function secretKey(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing or too short. Set it in your environment.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey());
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/**
 * Constant-time-ish password check. Not timing-perfect, but the surface is a
 * single admin login, and the session secret is the real protection.
 */
export function checkAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  if (candidate.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}
