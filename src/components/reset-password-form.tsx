"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { completePasswordReset } from "@/app/forgot-password/actions";
import { PasswordInput } from "@/components/password-input";
import { useLanguage } from "@/lib/i18n/language-context";

export function ResetPasswordForm({ token }: { token: string }) {
  const { tx } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [problem, setProblem] = useState<{ text: string; newLink?: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set("token", token);
    setBusy(true);
    setProblem(null);
    const result = await completePasswordReset(data).catch(
      () => ({ ok: false, error: "No connection. Check your internet and try again." }) as const,
    );
    setBusy(false);
    if (result.ok) setDone(true);
    else setProblem({ text: result.error, newLink: "expired" in result && result.expired });
  }

  if (done) {
    return (
      <div role="status">
        <p className="text-2xl font-bold">{tx("Your new password is saved")}</p>
        <Link href="/login" className="btn btn-action mt-6">
          {tx("Sign in")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor="reset-password-new" className="field-label">
          {tx("New password")}
        </label>
        <PasswordInput id="reset-password-new" name="newPassword" required minLength={8} autoComplete="new-password" />
        <p className="mt-1.5 text-muted">{tx("At least 8 characters.")}</p>
      </div>
      <div>
        <label htmlFor="reset-password-confirm" className="field-label">
          {tx("Write it once more")}
        </label>
        <PasswordInput id="reset-password-confirm" name="confirmPassword" required minLength={8} autoComplete="new-password" />
      </div>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {tx(problem.text)}{" "}
          {problem.newLink && (
            <Link href="/forgot-password" className="link">
              {tx("Get a new link")}
            </Link>
          )}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-action">
        {busy ? tx("Saving") : tx("Save new password")}
      </button>
    </form>
  );
}
