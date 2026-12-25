"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession } from "next-auth/react";
import { PasswordInput } from "@/components/password-input";
import { portalHref } from "@/components/site-header";
import { useLanguage } from "@/lib/i18n/language-context";
import { signInWith } from "@/lib/sign-in";

/** Only pages of this site. An address from outside would send people elsewhere. */
function ownPage(address?: string): string | null {
  return address && /^\/(?![/\\])/.test(address) ? address : null;
}

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const { tx } = useLanguage();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(null);
    const wrong = await signInWith(String(data.get("email")), String(data.get("password")));
    if (wrong) {
      setProblem(wrong);
      setBusy(false);
      return;
    }
    // Back to the page that asked them to sign in, or to their own page.
    router.push(ownPage(callbackUrl) ?? portalHref((await getSession())?.user?.role));
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor="login-email" className="field-label">
          {tx("Your email")}
        </label>
        <input id="login-email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="login-password" className="field-label">
          {tx("Password")}
        </label>
        <PasswordInput id="login-password" name="password" required autoComplete="current-password" />
        <Link href="/forgot-password" className="link mt-1 inline-flex min-h-11 items-center">
          {tx("Forgot your password?")}
        </Link>
      </div>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {tx(problem)}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-action">
        {busy ? tx("Signing in") : tx("Sign in")}
      </button>
    </form>
  );
}
