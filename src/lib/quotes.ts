import type { TestimonialRecord } from "@/lib/data/clients";

/** A testimonial without stray quote marks or brackets around it. */
export function cleanQuote(quote: string): string {
  return quote
    .trim()
    .replace(/^["“”'\[(]+/, "")
    .replace(/["“”\])]+$/, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

const sentences = (text: string) => cleanQuote(text).split(/(?<=[.!?])\s+(?=["“A-Z])/);

/** The first whole sentences of a long testimonial, never cut mid-sentence. */
export function shortQuote(quote: string, max = 230): string {
  const all = sentences(quote);
  let short = all[0];
  for (const next of all.slice(1)) {
    if (short.length + next.length + 1 > max) break;
    short += ` ${next}`;
  }
  return short;
}

/** How a testimonial ends: people tend to put their verdict last. */
export function closingQuote(quote: string, max = 200): string {
  const all = sentences(quote);
  let short = all[all.length - 1];
  for (const previous of all.slice(0, -1).reverse()) {
    if (short.length + previous.length + 1 > max) break;
    short = `${previous} ${short}`;
  }
  return short;
}

/** The sentence that contains some words, or the opening when none does. */
export function quoteAbout(quote: string, words: string): string {
  return (words && sentences(quote).find((s) => s.toLowerCase().includes(words.toLowerCase()))) || shortQuote(quote);
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** What the client of this project said about it, if they left a testimonial. */
export function testimonialFor(projectTitle: string, testimonials: TestimonialRecord[]): TestimonialRecord | undefined {
  const title = plain(projectTitle);
  return testimonials.find((t) => t.authorRole.length > 2 && title.includes(plain(t.authorRole)));
}

/** CHRISTIANA and "Damian .c" the way people write their names. */
export function personName(name: string): string {
  const tidy = name.trim().replace(/\s*\.\s*/g, " ").replace(/\s+/g, " ").trim();
  return tidy === tidy.toUpperCase() || /\b[a-z]$/.test(tidy)
    ? tidy.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase())
    : tidy;
}
