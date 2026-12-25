import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** A signature only this site can make, for links that carry an id. */
export function sign(text: string): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHmac("sha256", secret).update(text).digest("base64url");
}

export function isSignatureGood(text: string, given: string): boolean {
  const expected = Buffer.from(sign(text));
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
