"use client";

import { useState, useTransition, type FormEvent } from "react";
import { acknowledgeInactivityPolicy } from "@/app/partner/policy/actions";

export function PartnerPolicyForm() {
  const [working, start] = useTransition();
  const [problem, setProblem] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setProblem(null);
    // When it is accepted, the server sends them on to their page.
    start(async () => {
      const answer = await acknowledgeInactivityPolicy(data);
      if (answer?.error) setProblem(answer.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-2 grid gap-4 border-t border-line pt-5">
      <label className="flex items-start gap-3">
        <input type="checkbox" name="agreed" className="mt-0.5 h-6 w-6 shrink-0 accent-accent" />
        <span>I understand this and agree to it.</span>
      </label>
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}
      <button type="submit" disabled={working} className="btn btn-action">
        {working ? "Opening" : "Open my partner page"}
      </button>
    </form>
  );
}
