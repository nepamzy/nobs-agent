"use client";

import { useId, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { createClientAccount } from "@/app/signup/actions";
import { Modal } from "@/components/modal";
import { PasswordInput } from "@/components/password-input";
import { useLanguage } from "@/lib/i18n/language-context";
import { signInWith } from "@/lib/sign-in";

// The last step of booking a call for someone who isn't signed in. What they
// filled in stays on the page behind this and is sent as soon as they are in.
export function AccountModal({
  person,
  onClose,
  onReady,
}: {
  /** Name and email from the booking. Null keeps the pop-up closed. */
  person: { name: string; email: string } | null;
  onClose: () => void;
  onReady: () => void;
}) {
  const { tx } = useLanguage();
  return (
    <Modal open={person !== null} onClose={onClose} label={tx("One step left: your account")} className="on-paper w-[min(30rem,calc(100vw-1.5rem))]">
      {person && <Body person={person} onClose={onClose} onReady={onReady} />}
    </Modal>
  );
}

function Body({
  person,
  onClose,
  onReady,
}: {
  person: { name: string; email: string };
  onClose: () => void;
  onReady: () => void;
}) {
  const { tx } = useLanguage();
  const id = useId();
  const [email, setEmail] = useState(person.email);
  const [hasAccount, setHasAccount] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem(null);

    if (!hasAccount) {
      const made = await createClientAccount(data).catch(
        () => ({ ok: false, error: "No connection. Check your internet and try again." }) as const,
      );
      if (!made.ok) {
        setProblem(made.error);
        if ("exists" in made && made.exists) setHasAccount(true);
        setBusy(false);
        return;
      }
    }

    const wrong = await signInWith(String(data.get("email")), String(data.get("password")));
    setBusy(false);
    if (wrong) return setProblem(wrong);
    onReady();
  }

  return (
    <div className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold">
          {hasAccount ? tx("Sign in to send your booking") : tx("One step left: your account")}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={tx("Close")}
          className="-me-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-muted">
        {tx("Your booking, messages, files and receipts are kept in it. Your booking is sent as soon as you are in.")}
      </p>

      <form onSubmit={submit} className="mt-5 grid gap-4">
        {!hasAccount && (
          <div>
            <label className="field-label" htmlFor={`${id}-name`}>
              {tx("Your name")}
            </label>
            <input id={`${id}-name`} name="name" defaultValue={person.name} required minLength={2} maxLength={150} autoComplete="name" className="input" />
          </div>
        )}
        <div>
          <label className="field-label" htmlFor={`${id}-email`}>
            {tx("Your email")}
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="input"
          />
        </div>
        {!hasAccount && (
          <div>
            <label className="field-label" htmlFor={`${id}-phone`}>
              {tx("Phone number, WhatsApp if you have it")}
            </label>
            <input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              required
              minLength={7}
              maxLength={20}
              autoComplete="tel"
              className="input"
            />
          </div>
        )}
        <div>
          <label className="field-label" htmlFor={`${id}-password`}>
            {tx("Password")}
          </label>
          <PasswordInput
            id={`${id}-password`}
            name="password"
            required
            minLength={8}
            autoComplete={hasAccount ? "current-password" : "new-password"}
          />
          {!hasAccount && <p className="mt-1.5 text-muted">{tx("At least 8 characters.")}</p>}
        </div>
        {problem && (
          <p role="alert" className="font-semibold text-bad">
            {tx(problem)}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn btn-action">
          {busy ? tx("One moment") : hasAccount ? tx("Sign in and send") : tx("Create account and send")}
        </button>
        <div className="flex flex-wrap items-center gap-x-6">
          <button
            type="button"
            onClick={() => {
              setHasAccount(!hasAccount);
              setProblem(null);
            }}
            className="link min-h-11"
          >
            {hasAccount ? tx("I don’t have an account") : tx("I already have an account")}
          </button>
          {hasAccount && (
            <a href="/forgot-password" target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center">
              {tx("Forgot your password?")}
            </a>
          )}
        </div>
      </form>
    </div>
  );
}
