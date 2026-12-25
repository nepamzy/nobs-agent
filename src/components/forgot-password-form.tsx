"use client";

import { useState, type FormEvent } from "react";
import { requestPasswordReset } from "@/app/forgot-password/actions";
import { useLanguage } from "@/lib/i18n/language-context";

export function ForgotPasswordForm() {
  const { tx } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(null);
    const result = await requestPasswordReset(data).catch(
      () => ({ ok: false, error: "No connection. Check your internet and try again." }) as const,
    );
    setBusy(false);
    if (result.ok) setSentTo(String(data.get("email")).trim());
    else setProblem(result.error);
  }

  if (sentTo) {
    return (
      <div role="status">
        <p className="text-2xl font-bold">{tx("Check your email")}</p>
        <p className="mt-2 text-lg text-muted">
          {tx("If {email} has an account, the link is on its way. It works for one hour.", { email: sentTo })}
        </p>
        <button type="button" onClick={() => setSentTo(null)} className="btn btn-line mt-6">
          {tx("Try another email")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor="forgot-password-email" className="field-label">
          {tx("Your email")}
        </label>
        <input id="forgot-password-email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {tx(problem)}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-action">
        {busy ? tx("Sending") : tx("Email me the link")}
      </button>
    </form>
  );
}
