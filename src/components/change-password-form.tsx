"use client";

import { useState, type FormEvent } from "react";
import { changePassword } from "@/app/dashboard/settings/actions";
import { PasswordInput } from "@/components/password-input";
import { useLanguage } from "@/lib/i18n/language-context";

const fields = [
  { name: "currentPassword", label: "Your password now", fill: "current-password" },
  { name: "newPassword", label: "New password", fill: "new-password" },
  { name: "confirmPassword", label: "New password again", fill: "new-password" },
];

export function ChangePasswordForm() {
  const { tx } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // React clears event.currentTarget while we wait for the answer.
    const form = event.currentTarget;
    setSaving(true);
    setProblem(null);
    setSaved(false);
    const answer = await changePassword(new FormData(form)).catch(() => null);
    setSaving(false);
    if (!answer?.ok) return setProblem(answer?.error ?? "That did not work. Check your internet and try again.");
    setSaved(true);
    form.reset();
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={`change-${field.name}`} className="field-label">
            {tx(field.label)}
          </label>
          <PasswordInput id={`change-${field.name}`} name={field.name} required autoComplete={field.fill} />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={saving} className="btn btn-line btn-sm">
          {saving ? tx("Saving") : tx("Change the password")}
        </button>
        {problem ? (
          <p role="alert" className="font-semibold text-bad">
            {tx(problem)}
          </p>
        ) : (
          <p role="status" className="font-semibold text-good">
            {saved && tx("Your password is changed.")}
          </p>
        )}
      </div>
    </form>
  );
}
