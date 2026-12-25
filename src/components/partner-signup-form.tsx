"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createReferralPartnerAccount } from "@/app/partner/signup/actions";
import { PasswordInput } from "@/components/password-input";
import { SentPanel } from "@/components/sent-panel";
import { signInWith } from "@/lib/sign-in";

export function PartnerSignupForm({ recruiterCode }: { recruiterCode?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<{ position: number; statusUrl: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(null);

    const answer = await createReferralPartnerAccount(data).catch(() => null);
    if (!answer?.ok) {
      setBusy(false);
      return setProblem(answer?.error ?? "No connection. Check your internet and try again.");
    }
    if (answer.kind === "waitlisted") return setWaiting(answer);

    const refused = await signInWith(String(data.get("email")), String(data.get("password")));
    router.push(refused ? "/login?callbackUrl=/partner" : "/partner/policy");
    router.refresh();
  }

  if (waiting) {
    return (
      <SentPanel title={`You are number ${waiting.position} in line`}>
        <p className="mt-2 text-lg text-muted">
          We email you when a place is yours. Your account is ready then, so there is nothing more to fill in.
        </p>
        <a href={waiting.statusUrl} className="btn btn-line mt-6">
          See your place in line
        </a>
      </SentPanel>
    );
  }

  return (
    <form onSubmit={submit} className="on-paper grid gap-5 rounded-3xl p-5 sm:p-7">
      {recruiterCode && <input type="hidden" name="ref" value={recruiterCode} />}
      <div>
        <label htmlFor="partner-name" className="field-label">
          Your full name
        </label>
        <input id="partner-name" name="name" required autoComplete="name" className="input" />
      </div>
      <div>
        <label htmlFor="partner-email" className="field-label">
          Your email
        </label>
        <input id="partner-email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="partner-phone" className="field-label">
          Your WhatsApp number
        </label>
        <input
          id="partner-phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="0803 123 4567"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="partner-password" className="field-label">
          Choose a password
        </label>
        <PasswordInput
          id="partner-password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />
      </div>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="agreedToTerms" required className="mt-0.5 h-6 w-6 shrink-0 accent-accent" />
        <span>
          I agree to the{" "}
          <a href="/partner/agreement" target="_blank" className="link">
            partner agreement
          </a>{" "}
          and the{" "}
          <a href="/privacy" target="_blank" className="link">
            privacy policy
          </a>
          . The agreement starts today.
        </span>
      </label>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-action">
        {busy ? "Creating your account" : "Create my partner account"}
      </button>
      <p className="text-center">
        Already a partner?{" "}
        <a href="/login?callbackUrl=/partner" className="link">
          Sign in
        </a>
      </p>
    </form>
  );
}
