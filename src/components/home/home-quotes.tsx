import Link from "next/link";
import type { TestimonialRecord } from "@/lib/data/clients";
import { T } from "@/lib/i18n/language-context";
import { closingQuote, personName, shortQuote } from "@/lib/quotes";

function Who({ t }: { t: TestimonialRecord }) {
  return (
    <footer className="mt-4">
      <span className="font-bold">{personName(t.authorName)}</span>
      {t.authorRole && <span className="text-muted">, {personName(t.authorRole)}</span>}
    </footer>
  );
}

export function HomeQuotes({ testimonials }: { testimonials: TestimonialRecord[] }) {
  if (testimonials.length === 0) return null;
  const lead =
    testimonials.find((t) => t.featured) ?? [...testimonials].sort((a, b) => b.quote.length - a.quote.length)[0];
  const others = testimonials.filter((t) => t !== lead).slice(0, 3);

  return (
    <section className="bg-tint">
      <div className="wrap section">
        <h2 className="sr-only">
          <T>What clients say</T>
        </h2>
        <blockquote dir="auto" className="max-w-5xl">
          <p className="display-md leading-[1.18]!">“{closingQuote(lead.quote)}”</p>
          <Who t={lead} />
        </blockquote>
        {others.length > 0 && (
          <div className="mt-12 grid gap-x-10 gap-y-9 border-t border-line pt-9 md:grid-cols-3 lg:mt-16">
            {others.map((t, i) => (
              <blockquote key={t.id} dir="auto" className={i > 0 ? "hidden md:block" : undefined}>
                <p className="text-lg">“{shortQuote(t.quote)}”</p>
                <Who t={t} />
              </blockquote>
            ))}
          </div>
        )}
        <p className="mt-9">
          <Link href="/testimonials" className="link">
            <T>Read them in full</T>
          </Link>
        </p>
      </div>
    </section>
  );
}
