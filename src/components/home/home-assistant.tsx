"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ASSISTANT_STARTERS, openAssistant } from "@/components/site-assistant";
import { useLanguage } from "@/lib/i18n/language-context";

// What we build with AI, shown with the one we built for ourselves: the box
// sends a real question to the assistant on this site.
export function HomeAssistant() {
  const { tx } = useLanguage();
  const [question, setQuestion] = useState("");

  function ask(event: FormEvent) {
    event.preventDefault();
    openAssistant(question.trim() || undefined);
    setQuestion("");
  }

  return (
    <section className="on-brand">
      <div className="wrap section grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
        <div>
          <h2 className="display-lg">{tx("Customers write at midnight. Someone should answer.")}</h2>
          <p className="lead mt-5 max-w-[56ch]">
            {tx(
              "We build assistants that answer from your own prices, stock and policies, on your website and on WhatsApp. When one isn’t sure, it hands the customer to a person.",
            )}
          </p>
          <p className="mt-6">
            <Link href="/pricing#ai" className="link">
              {tx("See the AI packages")}
            </Link>
          </p>
        </div>

        <div>
          <form onSubmit={ask}>
            <label htmlFor="ask-assistant" className="block text-xl font-bold">
              {tx("Ours is on this page. Ask it something.")}
            </label>
            <div className="mt-4 flex gap-2">
              <input
                id="ask-assistant"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={500}
                autoComplete="off"
                className="input min-w-0 flex-1"
                placeholder={tx("Can parents pay school fees online?")}
              />
              <button type="submit" className="btn btn-action shrink-0">
                {tx("Ask")}
              </button>
            </div>
          </form>
          <ul className="mt-5 flex flex-wrap gap-2">
            {ASSISTANT_STARTERS.map((starter) => (
              <li key={starter}>
                <button type="button" onClick={() => openAssistant(tx(starter))} className="chip">
                  {tx(starter)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
