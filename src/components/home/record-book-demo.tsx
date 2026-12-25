"use client";

import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { DayPicture } from "./day-picture";
import type { Day } from "./days";
import { useLanguage } from "@/lib/i18n/language-context";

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

  return (
    <div>
      <div ref={stage} className="relative grid gap-5 lg:block lg:h-[30.5rem]">
        <div
          className="book on-book lg:absolute lg:end-0 lg:top-0 lg:w-[28.5rem] lg:rotate-[1.6deg] lg:[--gutter:8.75rem] rtl:lg:-rotate-[1.6deg]"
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
                <li
                  key={entry.text}
                  className="book-row write-in relative font-semibold"
                  style={{ animationDelay: `${1 + i * 0.45}s` }}
                >
                  <span className="absolute start-[calc(var(--gutter)-2.65rem)] flex h-[1.45rem] w-[1.45rem] items-center justify-center rounded-full bg-[#12784a] text-white">
                    <Check size={14} strokeWidth={3.4} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{tx(entry.text)}</span>
                  <span className="ps-2 text-sm font-medium text-muted max-[22.5rem]:hidden">{tx(entry.note)}</span>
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

      <div className="mt-5 flex min-h-[4.5rem] items-start justify-between gap-4 lg:mt-3 lg:ps-1">
        <p>
          <span className="font-bold">
            {paid ? tx("You didn’t write any of that.") : tx("Tap Pay on the phone and watch the book.")}
          </span>{" "}
          <span className="text-muted">{tx("The names and amounts are samples.")}</span>
        </p>
        {paid && (
          <button type="button" onClick={() => setPaid(false)} className="btn btn-line btn-sm shrink-0">
            <RotateCcw size={17} aria-hidden="true" />
            {tx("Again")}
          </button>
        )}
      </div>
    </div>
  );
}
