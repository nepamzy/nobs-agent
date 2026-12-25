"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, RotateCcw } from "lucide-react";
import { DayPicture } from "./day-picture";
import type { Day } from "./days";
import { useLanguage } from "@/lib/i18n/language-context";

/** About how wide a line is in the handwriting, in ems. Arabic and Chinese letters are wider. */
const widthOf = (line: string) =>
  [...line].reduce((sum, letter) => sum + (letter >= "\u2e80" ? 1 : letter >= "\u0600" ? 0.55 : 0.39), 0);

/** How long the page waits for the visitor to tap Pay before it shows them. */
const SHOW_AFTER = 4200;

// The customer's phone next to the owner's record book. Tapping Pay strikes
// out the owner's scribbles and writes the clean lines. If nobody taps, it
// plays once on its own, because the point is what happens after.
export function RecordBookDemo({ day }: { day: Day }) {
  const { tx } = useLanguage();
  const [paid, setPaid] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node || paid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const watch = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry.isIntersecting) timer = setTimeout(() => setPaid(true), SHOW_AFTER);
      },
      { threshold: 0.6 },
    );
    watch.observe(node);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
    };
  }, [paid]);

  // The handwriting gets smaller when the longest line would run off the page.
  const widest = Math.max(...day.scribbles.map((line) => widthOf(tx(line))));

  return (
    <div>
      <div ref={stage} className="relative grid grid-cols-[minmax(0,1fr)] gap-5 lg:block lg:h-[30.5rem]">
        <div
          style={{ "--widest": widest } as CSSProperties}
          className="book on-book [container-type:inline-size] lg:absolute lg:end-0 lg:top-0 lg:w-[28.5rem] lg:rotate-[1.6deg] lg:[--gutter:8.75rem] rtl:lg:-rotate-[1.6deg]"
        >
          <p className="book-row pt-3">
            <span className="biro">{tx(day.weekday)}</span>
          </p>
          <ul>
            {day.scribbles.map((line, i) => (
              <li key={line} className="book-row">
                <span className="biro relative">
                  {paid ? <s className="no-underline">{tx(line)}</s> : tx(line)}
                  {paid && (
                    <svg
                      viewBox="0 0 200 20"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="strike pointer-events-none absolute -inset-x-1.5 top-1/2 h-5 w-[calc(100%+0.75rem)] -translate-y-1/2 overflow-visible"
                    >
                      <path
                        d={["M2 13C50 5 120 17 198 7", "M2 8C60 16 130 4 198 12", "M2 12C40 6 140 16 198 8"][i]}
                        pathLength="1"
                        fill="none"
                        stroke="var(--color-biro)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        style={{ animationDelay: `${0.25 + i * 0.22}s` }}
                      />
                    </svg>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <ul aria-live="polite" className="min-h-[calc(var(--row)*4)]">
            {paid &&
              day.entries.map((entry, i) => (
                // The note goes to a second, hidden line when there is no room for both.
                <li
                  key={entry.text}
                  className="book-row write-in relative h-[var(--row)] flex-wrap content-start overflow-hidden leading-[var(--row)] font-semibold"
                  style={{ animationDelay: `${1 + i * 0.45}s` }}
                >
                  <span className="absolute start-[calc(var(--gutter)-2.65rem)] flex h-[1.45rem] w-[1.45rem] items-center justify-center rounded-full bg-[#12784a] text-white">
                    <Check size={14} strokeWidth={3.4} aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate">{tx(entry.text)}</span>
                  <span className="ms-auto ps-2 text-sm leading-[var(--row)] font-medium text-muted">{tx(entry.note)}</span>
                </li>
              ))}
          </ul>
          <div className="h-[var(--row)] lg:h-[calc(var(--row)*2)]" />
        </div>

        <div className="on-paper rounded-3xl p-3 shadow-[0_24px_48px_-20px_rgb(60_15_0/0.6)] lg:absolute lg:start-0 lg:top-[5.25rem] lg:w-[14.25rem] lg:rounded-[2.1rem] lg:border-[9px] lg:border-brand dark:lg:border-brand-deep">
          <div className="grid grid-cols-[6.5rem_1fr] items-center gap-3.5 lg:block">
            <DayPicture id={day.id} className="h-[5.5rem] w-full rounded-2xl lg:h-[9.25rem]" />
            <div className="lg:mt-3 lg:px-0.5">
              <p className="text-lg leading-snug font-bold">{tx(day.item)}</p>
              <p className="text-sm text-muted">{tx(day.detail)}</p>
            </div>
          </div>
          <div className="flex items-baseline justify-between px-0.5 pt-3 pb-3 text-lg font-bold lg:pt-9">
            <span>{tx("Total")}</span>
            <span>{day.amount}</span>
          </div>
          <button
            type="button"
            onClick={() => setPaid(true)}
            aria-disabled={paid}
            className={`btn w-full ${paid ? "cursor-default bg-[#12784a] text-white" : "btn-action"}`}
          >
            {paid ? (
              <>
                <Check size={20} strokeWidth={3} aria-hidden="true" />
                {tx("Paid")}
              </>
            ) : (
              tx("Pay {amount}", { amount: day.amount })
            )}
          </button>
        </div>
      </div>

      {/* On a laptop this ends the first screen, and the chat button floats at its far side: "Again" stays close. */}
      <div className="mt-5 flex min-h-[4.5rem] items-start justify-between gap-4 lg:mt-1.5 lg:grid lg:grid-cols-[auto_1fr] lg:grid-rows-[2.75rem_auto] lg:items-center lg:gap-y-0 lg:ps-1">
        <p className="lg:contents">
          <span className="font-bold">
            {paid ? tx("You didn’t write any of that.") : tx("Tap Pay on the phone and watch the book.")}
          </span>{" "}
          <span className="text-muted lg:col-span-2 lg:row-start-2">{tx("The names and amounts are samples.")}</span>
        </p>
        {paid && (
          <button
            type="button"
            onClick={() => setPaid(false)}
            className="btn btn-line btn-sm shrink-0 lg:col-start-2 lg:row-start-1 lg:justify-self-start"
          >
            <RotateCcw size={17} aria-hidden="true" />
            {tx("Again")}
          </button>
        )}
      </div>
    </div>
  );
}
