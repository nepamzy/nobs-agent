"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { saveNotes } from "@/app/admin/clients/[id]/briefs/actions";
import { answeredText, type ScopingAnswer } from "@/lib/scoping-notes";

type State = "quiet" | "saved" | "waiting" | "failed";

/**
 * The questions to ask, with room for the answers. It is used during a call,
 * often on a phone, so there is no button to forget: it saves by itself.
 */
export function ScopingNotes({ id, title, start }: { id: string; title: string; start: ScopingAnswer[] }) {
  const [answers, setAnswers] = useState(start);
  const [state, setState] = useState<State>("quiet");
  const [copied, setCopied] = useState(false);
  const newest = useRef(start);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function save() {
    clearTimeout(timer.current);
    timer.current = undefined;
    const sending = newest.current;
    const kept = await saveNotes(id, sending).catch(() => false);
    // Something typed in the meantime has its own save on the way.
    if (sending !== newest.current) return;
    setState(kept ? "saved" : "failed");
    if (kept) setTimeout(() => setState((now) => (now === "saved" ? "quiet" : now)), 1500);
  }

  function change(index: number, part: Partial<ScopingAnswer>) {
    newest.current = answers.map((answer, i) => (i === index ? { ...answer, ...part } : answer));
    setAnswers(newest.current);
    setState("waiting");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 700);
  }

  useEffect(() => {
    // Leaving for another app or tab saves at once.
    const leave = () => {
      if (document.visibilityState === "hidden" && timer.current) void save();
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (state === "waiting" || state === "failed") event.preventDefault();
    };
    document.addEventListener("visibilitychange", leave);
    window.addEventListener("beforeunload", warn);
    return () => {
      document.removeEventListener("visibilitychange", leave);
      window.removeEventListener("beforeunload", warn);
    };
  });

  async function copy() {
    const text = answers
      .filter((answer) => answer.checked || answer.comment.trim())
      .map((answer) => `${answer.question}\n${answer.comment.trim() || "Yes"}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(`${title}\n\n${text}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Some browsers refuse. The notes are on the page to select by hand.
    }
  }

  const groups = [...new Set(answers.map((answer) => answer.group))];

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <p className="text-muted">{answeredText(answers)}. It saves while you type.</p>
        <button type="button" onClick={copy} className="link inline-flex min-h-11 items-center gap-2">
          {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy the answers"}</span>
        </button>
      </div>

      {groups.map((group) => (
        <section key={group} className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">{group}</h2>
          <ul className="mt-2 divide-y divide-line">
            {answers.map((answer, i) =>
              answer.group !== group ? null : (
                <li key={i} className="py-4 last:pb-0">
                  <label className="flex items-start gap-3 font-semibold">
                    <input
                      type="checkbox"
                      checked={answer.checked}
                      onChange={(event) => change(i, { checked: event.target.checked })}
                      className="mt-0.5 h-6 w-6 shrink-0 accent-accent"
                    />
                    {answer.question}
                  </label>
                  <textarea
                    value={answer.comment}
                    onChange={(event) =>
                      // The first word of an answer ticks the question.
                      change(i, { comment: event.target.value, ...(answer.comment ? {} : { checked: true }) })
                    }
                    rows={1}
                    placeholder="What they said"
                    aria-label={`Answer to: ${answer.question}`}
                    className="input mt-2.5 min-h-12 [field-sizing:content]"
                  />
                </li>
              ),
            )}
          </ul>
        </section>
      ))}

      <p
        role="status"
        className={`sticky bottom-4 ms-auto w-fit rounded-full px-4 py-2 font-semibold shadow-lg max-md:bottom-24 ${
          state === "failed" ? "bg-bad text-page" : "on-brand"
        } ${state === "quiet" ? "invisible" : ""}`}
      >
        {state === "saved" && "Saved"}
        {state === "waiting" && "Saving"}
        {state === "failed" && (
          <>
            Not saved.{" "}
            <button type="button" onClick={save} className="underline">
              Try again
            </button>
          </>
        )}
      </p>
    </div>
  );
}
