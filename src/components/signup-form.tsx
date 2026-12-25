"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClientAccount } from "@/app/signup/actions";
import { PasswordInput } from "@/components/password-input";
import { useLanguage } from "@/lib/i18n/language-context";
import { signInWith } from "@/lib/sign-in";

export function SignupForm({ referralCode }: { referralCode?: string }) {
  const { tx } = useLanguage();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(null);
    const made = await createClientAccount(data).catch(
      () => ({ ok: false, error: "No connection. Check your internet and try again." }) as const,
    );
    if (!made.ok) {
      setProblem(made.error);
      setBusy(false);
      return;
    }
    const wrong = await signInWith(String(data.get("email")), String(data.get("password")));
    // First the call, which most new clients came for. They can skip it there.
    router.push(wrong ? "/login" : "/booking?postSignup=1");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      {referralCode && <input type="hidden" name="ref" value={referralCode} />}
      <div>
        <label htmlFor="signup-name" className="field-label">
          {tx("Your name")}
        </label>
        <input id="signup-name" name="name" required minLength={2} maxLength={150} autoComplete="name" className="input" />
      </div>
      <div>
        <label htmlFor="signup-organization" className="field-label">
          {tx("Business or organisation (optional)")}
        </label>
        <input id="signup-organization" name="organization" maxLength={150} autoComplete="organization" className="input" />
      </div>
      <div>
        <label htmlFor="signup-email" className="field-label">
          {tx("Your email")}
        </label>
        <input id="signup-email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="signup-phone" className="field-label">
          {tx("Phone number, WhatsApp if you have it")}
        </label>
        <input
          id="signup-phone"
          name="phone"
          type="tel"
          required
          minLength={7}
          maxLength={20}
          autoComplete="tel"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="signup-password" className="field-label">
          {tx("Password")}
        </label>
        <PasswordInput id="signup-password" name="password" required minLength={8} autoComplete="new-password" />
        <p className="mt-1.5 text-muted">{tx("At least 8 characters.")}</p>
      </div>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {tx(problem)}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-action">
        {busy ? tx("Creating your account") : tx("Create account")}
      </button>
    </form>
  );
}
