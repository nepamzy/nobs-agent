import "server-only";
import { siteBase } from "@/lib/email-layout";
import { isSignatureGood, sign } from "@/lib/sign";

// A link that proves someone reads the mail sent to an address. It only works
// while they are signed in to the account it was made for, so a person who gets
// it about an account that isn't theirs can't confirm that account by opening it.

const DAYS = 14;

const about = (user: { id: string; email: string }, until: string) =>
  `confirm-email|${user.id}|${user.email.toLowerCase()}|${until}`;

export function confirmEmailUrl(user: { id: string; email: string }): string {
  const until = String(Date.now() + DAYS * 24 * 60 * 60 * 1000);
  return `${siteBase()}/confirm-email?until=${until}&key=${sign(about(user, until))}`;
}

export function isConfirmLinkGood(user: { id: string; email: string }, until: string, key: string): boolean {
  return Number(until) > Date.now() && isSignatureGood(about(user, until), key);
}
