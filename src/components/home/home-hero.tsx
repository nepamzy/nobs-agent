"use client";

import { useState } from "react";
import Link from "next/link";
import { days } from "./days";
import { RecordBookDemo } from "./record-book-demo";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";

export function HomeHero() {
  const { tx } = useLanguage();
  const [day, setDay] = useState(days[0]);

  return (
    <section className="on-blaze overflow-hidden">
      <div className="wrap grid gap-9 pt-9 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:items-center lg:gap-12 lg:pt-14 lg:pb-16">
        <div>
          {/* Who we are comes first. The line under it changes with the business picked beside it. */}
          <h1 className="display-md max-w-[24ch]">
            {tx(
              "NOBS AGENT is a software and AI engineering company in Kaduna. We design, build and look after the systems that businesses, schools and institutions run on.",
            )}
          </h1>
          <p className="mt-5 min-h-[2lh] max-w-[38ch] text-xl leading-snug font-semibold sm:text-2xl lg:mt-6">
            {tx(day.headline)}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 lg:mt-8">
            <Link href="/start" className="btn btn-brand flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-6">
              {tx("Start a project")}
            </Link>
            <WhatsAppLink
              className="btn btn-line flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-6"
              message="Hello NOBS AGENT, I want to ask about a project."
            >
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">{tx("Chat on WhatsApp")}</span>
            </WhatsAppLink>
          </div>
        </div>

        <div className="min-w-0">
          <div
            role="group"
            aria-label={tx("What do you run?")}
            className="scrollbar-none -mx-[clamp(1.125rem,4vw,2.25rem)] mb-6 flex items-center gap-2 overflow-x-auto px-[clamp(1.125rem,4vw,2.25rem)] lg:mx-0 lg:px-1"
          >
            <span className="shrink-0 pe-1 font-semibold">{tx("I run a")}</span>
            {days.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={d.id === day.id}
                onClick={() => setDay(d)}
                className="chip shrink-0"
              >
                {tx(d.label)}
              </button>
            ))}
          </div>
          <RecordBookDemo key={day.id} day={day} />
        </div>
      </div>
    </section>
  );
}
