"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { SentPanel } from "@/components/sent-panel";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";
import { sendLead, type LeadField } from "@/lib/send-lead";

type Sent = { name: string; phone: string };

// Three short fields and no account: the visitor leaves a number and we open
// the conversation on WhatsApp.
export function AskForm({ example = "A restaurant in Kaduna. I want people to order and pay online." }: { example?: string }) {
  const { tx } = useLanguage();
  const pathname = usePathname();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [problem, setProblem] = useState<{ text: string; field?: LeadField } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setSending(true);
    setProblem(null);
    const result = await sendLead({
      name: text("name"),
      phone: text("phone"),
      message: text("message"),
      website: text("website"),
      page: pathname,
    });
    setSending(false);
    if (result.ok) {
      setSent({ name: text("name").split(/\s+/)[0], phone: text("phone") });
      return;
    }
    setProblem({ text: result.error, field: result.field });
    form.current?.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
  }

  if (sent) {
    return (
      <SentPanel title={tx("Got it, {name}.", { name: sent.name })}>
        <p className="mt-2 text-lg text-muted">
          {tx("We will message {phone} on WhatsApp within one business day.", { phone: sent.phone })}
        </p>
        <WhatsAppLink className="btn btn-line mt-6" message="Hello NOBS AGENT, I just left my number on your website.">
          {tx("Message us now instead")}
        </WhatsAppLink>
      </SentPanel>
    );
  }

  const problemId = `${id}-problem`;
  const describe = (field: LeadField) =>
    problem?.field === field ? { "aria-invalid": true, "aria-describedby": problemId } : {};

  return (
    <form ref={form} onSubmit={submit} noValidate className="on-paper grid gap-4 rounded-3xl p-5 sm:p-7">
      <div>
        <label className="field-label" htmlFor={`${id}-message`}>
          {tx("What do you run, and what do you need?")}
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={2}
          maxLength={3000}
          className="input min-h-[5.5rem]!"
          placeholder={tx(example)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor={`${id}-name`}>
            {tx("Your name")}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            maxLength={100}
            className="input"
            required
            {...describe("name")}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`${id}-phone`}>
            {tx("Your WhatsApp number")}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={40}
            className="input"
            placeholder="0803 123 4567"
            required
            {...describe("phone")}
          />
        </div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {problem && (
        <p id={problemId} role="alert" className="font-semibold text-bad">
          {tx(problem.text)}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn btn-action">
        {sending ? tx("Sending") : tx("Message me on WhatsApp")}
      </button>
    </form>
  );
}
