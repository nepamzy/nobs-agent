"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Star } from "lucide-react";
import { SentPanel } from "@/components/sent-panel";
import { useLanguage } from "@/lib/i18n/language-context";

const words = ["Bad", "Not good", "Okay", "Good", "Very good"];

export type TestimonialResult = { ok: true } | { ok: false; error: string };

/** Stars and a few words from a client. `children` stand above it until it is sent. */
export function TestimonialForm({
  action,
  fields,
  className,
  children,
}: {
  action: (data: FormData) => Promise<TestimonialResult>;
  fields: Record<string, string>;
  className: string;
  children: ReactNode;
}) {
  const { tx } = useLanguage();
  const [rating, setRating] = useState(0);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!rating) return setProblem("Choose how many stars.");
    if (String(data.get("quote")).trim().length < 10) return setProblem("Write a sentence or two.");
    setSending(true);
    setProblem(null);
    const answer = await action(data).catch(() => null);
    setSending(false);
    if (answer?.ok) setSent(true);
    else setProblem(answer?.error ?? "It did not send. Check your internet and try again.");
  }

  if (sent) {
    return (
      <SentPanel title={tx("Thank you")}>
        <p className="mt-2 text-lg text-muted">{tx("We read it, and then it goes on the testimonials page.")}</p>
      </SentPanel>
    );
  }

  return (
    <section className={className}>
      {children}
      <form onSubmit={send} noValidate className="mt-5 grid gap-5">
        {Object.entries(fields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <fieldset>
          <legend className="field-label">{tx("Stars")}</legend>
          <div className="-ms-2 flex items-center">
            {words.map((word, i) => (
              <label
                key={word}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="rating"
                  value={i + 1}
                  checked={rating === i + 1}
                  onChange={() => {
                    setRating(i + 1);
                    setProblem(null);
                  }}
                  className="sr-only"
                  aria-label={`${i + 1}: ${tx(word)}`}
                />
                <Star size={30} aria-hidden="true" className={i < rating ? "fill-current" : ""} />
              </label>
            ))}
            {rating > 0 && <span className="ms-2 font-semibold">{tx(words[rating - 1])}</span>}
          </div>
        </fieldset>
        <div>
          <label htmlFor="testimonial-quote" className="field-label">
            {tx("In your own words")}
          </label>
          <textarea
            id="testimonial-quote"
            name="quote"
            rows={4}
            maxLength={1000}
            placeholder={tx("What was it like, and what is different for you now?")}
            className="input"
          />
        </div>
        {problem && (
          <p role="alert" className="font-semibold text-bad">
            {tx(problem)}
          </p>
        )}
        <button type="submit" disabled={sending} className="btn btn-brand justify-self-start">
          {sending ? tx("Sending") : tx("Send")}
        </button>
      </form>
    </section>
  );
}
