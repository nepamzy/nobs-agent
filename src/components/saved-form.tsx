"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { useLanguage } from "@/lib/i18n/language-context";

/** A small form that says whether it worked. The fields keep what was typed, unless `clear`. */
export function SavedForm({
  action,
  button,
  busy,
  done,
  look = "btn-action",
  ask,
  clear = false,
  children,
}: {
  /** Can answer with what is wrong, in words for the person. */
  action: (data: FormData) => Promise<void | { ok: true } | { ok: false; error: string }>;
  button: string;
  busy: string;
  done: string;
  look?: string;
  /** Asked before it is sent, for something that is hard to undo. */
  ask?: string;
  /** Empty the fields once it is saved, for a form that adds something. */
  clear?: boolean;
  children?: ReactNode;
}) {
  const { tx } = useLanguage();
  const [saved, setSaved] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [working, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ask && !confirm(ask)) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaved(false);
    setProblem(null);
    start(async () => {
      try {
        const answer = await action(data);
        if (answer && !answer.ok) return setProblem(answer.error);
        setSaved(true);
        if (clear) form.reset();
      } catch (error) {
        // An action that opens another page ends with an error of Next's own.
        unstable_rethrow(error);
        setProblem("That did not work. Check your internet and try again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={working} className={`btn btn-sm ${look}`}>
          {working ? tx(busy) : tx(button)}
        </button>
        <p role="status" className={`font-semibold ${problem ? "text-bad" : "text-good"}`}>
          {problem ? tx(problem) : saved ? tx(done) : null}
        </p>
      </div>
    </form>
  );
}
