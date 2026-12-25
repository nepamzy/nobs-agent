"use client";

import { Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { readablePhone } from "@/lib/whatsapp-link";
import type { Answers } from "./plan";

/** The page shows at least this many lines, written or not. */
const LINES = 9;

/** The record book, with the visitor's answers written into it as they give them. */
export function BriefBook({ answers, run }: { answers: Answers; run: string | null }) {
  const { tx } = useLanguage();
  const lines: { text: string; ticked?: boolean }[] = [];
  // An unfinished first line shows what the page is for.
  lines.push({ text: tx("I run {what}", { what: run ?? "…" }) });
  for (const need of answers.needs) lines.push({ text: tx(need), ticked: true });
  if (answers.extra.trim()) lines.push({ text: answers.extra.trim(), ticked: true });
  if (answers.timing) lines.push({ text: tx(answers.timing) });
  if (answers.name.trim()) lines.push({ text: answers.name.trim() });
  if (answers.phone.trim()) lines.push({ text: readablePhone(answers.phone.trim()) });
  const empty = Math.max(1, LINES - lines.length);

  return (
    <div className="book on-book pt-[var(--row)] lg:rotate-[1.6deg] rtl:lg:-rotate-[1.6deg]">
      <h2 className="sr-only">{tx("Your answers so far")}</h2>
      <ul>
        {lines.map((line) => (
          <li key={line.text} className="book-row write-in relative items-start">
            {line.ticked && (
              <span className="absolute start-[calc(var(--gutter)-2.65rem)] flex h-[var(--row)] items-center">
                <span className="flex h-[1.45rem] w-[1.45rem] items-center justify-center rounded-full bg-[#12784a] text-white">
                  <Check size={14} strokeWidth={3.4} aria-hidden="true" />
                </span>
              </span>
            )}
            <span className="biro min-w-0 leading-[var(--row)]! break-words whitespace-normal!">{line.text}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" style={{ height: `calc(var(--row) * ${empty})` }} />
    </div>
  );
}
