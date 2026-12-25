"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { SentPanel } from "@/components/sent-panel";
import { useLanguage } from "@/lib/i18n/language-context";

type Field = "name" | "email" | "company" | "message";

// Open to everyone, no account needed.
export function ContactForm() {
  const { tx } = useLanguage();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null);
  const [problem, setProblem] = useState<{ text: string; field?: Field } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setSending(true);
    setProblem(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setSentTo({ name: data.name.trim().split(/\s+/)[0], email: data.email.trim() });
      } else {
        const body = (await res.json().catch(() => ({}))) as { error?: string; field?: Field };
        setProblem({ text: body.error ?? "We couldn’t send that just now. Try again, or message us on WhatsApp.", field: body.field });
        form.current?.querySelector<HTMLElement>(`[name="${body.field}"]`)?.focus();
      }
    } catch {
      setProblem({ text: "No connection. Check your internet and try again." });
    }
    setSending(false);
  }

  if (sentTo) {
    return (
      <SentPanel title={tx("Message sent. Thank you, {name}.", { name: sentTo.name })}>
        <p className="mt-2 text-lg text-muted">
          {tx("We reply to {email} within one business day.", { email: sentTo.email })}
        </p>
        <button type="button" onClick={() => setSentTo(null)} className="btn btn-line mt-6">
          {tx("Write another message")}
        </button>
      </SentPanel>
    );
  }

  const problemId = `${id}-problem`;
  const props = (name: Field) => ({
    id: `${id}-${name}`,
    name,
    className: "input",
    ...(problem?.field === name ? { "aria-invalid": true, "aria-describedby": problemId } : {}),
  });

  return (
    <form ref={form} onSubmit={submit} noValidate className="on-paper grid gap-4 rounded-3xl p-5 sm:p-7">
      <h2 className="text-2xl font-bold">{tx("Or write it here")}</h2>
      <div>
        <label className="field-label" htmlFor={`${id}-message`}>
          {tx("What do you need?")}
        </label>
        <textarea
          {...props("message")}
          rows={5}
          maxLength={5000}
          placeholder={tx("Tell us about the business, what should change and when you need it.")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor={`${id}-name`}>
            {tx("Your name")}
          </label>
          <input {...props("name")} autoComplete="name" maxLength={100} />
        </div>
        <div>
          <label className="field-label" htmlFor={`${id}-email`}>
            {tx("Your email")}
          </label>
          <input {...props("email")} type="email" inputMode="email" autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor={`${id}-company`}>
          {tx("Business or organisation (optional)")}
        </label>
        <input {...props("company")} autoComplete="organization" maxLength={150} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {problem && (
        <p id={problemId} role="alert" className="font-semibold text-bad">
          {tx(problem.text)}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn btn-action">
        {sending ? tx("Sending") : tx("Send message")}
      </button>
    </form>
  );
}
