import "server-only";
import { siteBase } from "@/lib/email-layout";
import { isSignatureGood, sign } from "@/lib/sign";

// A page where one client can leave a testimonial without an account. The link
// is theirs: it carries their id and a signature, so nobody can write in the
// name of a client by guessing.

export const reviewUrl = (clientId: string) => `${siteBase()}/review/${clientId}.${sign(`review|${clientId}`)}`;

/** The client a review link was made for, or null when it isn't one of ours. */
export function reviewClientId(token: string): string | null {
  const [clientId, signature] = token.split(".");
  return clientId && signature && isSignatureGood(`review|${clientId}`, signature) ? clientId : null;
}

export const reviewMessage = (name: string, link: string) =>
  `Hello ${name.trim().split(/\s+/)[0]}, thank you for working with NOBS AGENT. Would you write one or two sentences about how it went? You don’t need an account: ${link}`;
