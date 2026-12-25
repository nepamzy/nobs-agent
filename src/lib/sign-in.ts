import { signIn } from "next-auth/react";

/** Signs someone in without leaving the page. Returns what went wrong, or null. */
export async function signInWith(email: string, password: string): Promise<string | null> {
  try {
    const result = await signIn("credentials", { email: email.trim(), password, redirect: false });
    if (!result?.error) return null;
    if (result.code === "account_suspended") {
      return "This account is suspended. Message us if you think that is a mistake.";
    }
    return result.error === "CredentialsSignin"
      ? "That email and password don’t match. Check them and try again."
      : "We couldn’t sign you in just now. Try again in a minute.";
  } catch {
    return "No connection. Check your internet and try again.";
  }
}
