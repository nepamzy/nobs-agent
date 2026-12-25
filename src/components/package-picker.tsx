"use client";

import { useState } from "react";
import Link from "next/link";
import { PackageIllustration } from "@/components/package-illustration";
import { TickList } from "@/components/tick-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";

export type PickerChoice = {
  slug: string;
  run: string;
  name: string;
  timeline: string;
  package: string;
  line: string;
  system: string[];
  ai: string[];
};

/** "I run a school": shows the one package that fits. */
export function PackagePicker({ choices }: { choices: PickerChoice[] }) {
  const { tx } = useLanguage();
  const [slug, setSlug] = useState(choices[0].slug);
  const chosen = choices.find((c) => c.slug === slug) ?? choices[0];
  const title = tx(chosen.package);

  return (
    <div>
      <h2 id="picker-label" className="text-xl font-bold">
        {tx("I run")}
      </h2>
      <div
        role="group"
        aria-labelledby="picker-label"
        className="scrollbar-none -mx-[clamp(1.125rem,4vw,2.25rem)] mt-3 flex gap-2 overflow-x-auto px-[clamp(1.125rem,4vw,2.25rem)] py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {choices.map((c) => (
          <button
            key={c.slug}
            type="button"
            className="chip shrink-0"
            aria-pressed={c.slug === slug}
            onClick={() => setSlug(c.slug)}
          >
            {tx(c.run)}
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="on-paper mt-6 grid gap-8 overflow-hidden rounded-3xl lg:grid-cols-[1.12fr_1fr] lg:gap-12"
      >
        <div className="lg:pb-9">
          <PackageIllustration name={chosen.package} sizes="(min-width: 1024px) 42rem, 92vw" />
          <div className="px-5 pt-6 sm:px-8">
            <h3 className="display-md">{title}</h3>
            <p className="lead mt-2">{tx(chosen.line)}</p>
            <p className="mt-3 font-semibold">{tx(chosen.timeline)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <WhatsAppLink
                className="btn btn-action"
                message="Hello NOBS AGENT, I run {business}. How much would this cost me: {package}?"
                values={{ business: chosen.run, package: chosen.package }}
              >
                {tx("Ask for the price")}
              </WhatsAppLink>
              <Link href={`/booking?service=${encodeURIComponent(chosen.package)}`} className="btn btn-line">
                {tx("Book a free call")}
              </Link>
            </div>
          </div>
        </div>
        <div className="grid content-start gap-7 px-5 pb-7 sm:px-8 sm:pb-9 lg:ps-0 lg:pt-9">
          <div>
            <h4 className="mb-3 text-lg font-bold">{tx("What you get")}</h4>
            <TickList items={chosen.system} />
          </div>
          <div>
            <h4 className="mb-3 text-lg font-bold">{tx("The AI that comes with it")}</h4>
            <TickList items={chosen.ai} />
          </div>
          <p>
            <Link href={`/for/${chosen.slug}`} className="link">
              {tx("See the page for {name}", { name: tx(chosen.name) })}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
