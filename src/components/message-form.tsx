"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { MessageAttachmentInput } from "@/components/message-attachment-input";
import { useLanguage } from "@/lib/i18n/language-context";

/** Writing a message, anywhere on the site. Empties itself once the message is sent. */
export function MessageForm({
  action,
  fields = {},
  label = "Your message",
  placeholder,
  attach = true,
  signEndpoint,
}: {
  action: (data: FormData) => Promise<void>;
  /** Hidden values the action needs, like which project this is about. */
  fields?: Record<string, string>;
  label?: string;
  placeholder?: string;
  attach?: boolean;
  signEndpoint?: string;
}) {
  const { tx } = useLanguage();
  const id = useId();
  const [sent, setSent] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, startSending] = useTransition();

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!String(data.get("body")).trim() && !data.get("attachmentUrl")) {
      setProblem(attach ? "Write something or add a file first." : "Write something first.");
      form.querySelector("textarea")?.focus();
      return;
    }
    setProblem(null);
    startSending(async () => {
      try {
        await action(data);
        setSent((n) => n + 1);
      } catch {
        setProblem("It did not send. Check your internet and try again.");
      }
    });
  }

  return (
    <form onSubmit={send} noValidate className="mt-5 border-t border-line pt-5">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label htmlFor={id} className="field-label">
        {tx(label)}
      </label>
      {/* A new key gives an empty box and no file for the next message. */}
      <div key={sent}>
        <textarea
          id={id}
          name="body"
          rows={3}
          maxLength={3000}
          placeholder={placeholder && tx(placeholder)}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? `${id}-problem` : undefined}
          className="input !min-h-24"
        />
        {attach && <MessageAttachmentInput signEndpoint={signEndpoint} />}
      </div>
      {problem && (
        <p id={`${id}-problem`} role="alert" className="mt-2 font-semibold text-bad">
          {tx(problem)}
        </p>
      )}
      <div className="mt-3 flex items-center gap-4">
        <button type="submit" disabled={sending} className="btn btn-action btn-sm">
          {sending ? tx("Sending") : tx("Send")}
        </button>
        <p role="status" className="font-semibold text-good">
          {sent > 0 && !sending && !problem && tx("Sent.")}
        </p>
      </div>
    </form>
  );
}
