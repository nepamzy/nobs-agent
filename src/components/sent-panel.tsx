"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Check } from "lucide-react";

/** What replaces a form once it is sent. */
export function SentPanel({ title, children }: { title: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);

  // It is shorter than the form it replaces, so on a phone it would land
  // above the screen. Bring it back into view and let screen readers read it.
  useEffect(() => {
    panel.current?.scrollIntoView({ block: "center" });
    panel.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={panel} role="status" tabIndex={-1} className="on-paper rounded-3xl p-6 focus:outline-none sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-good text-white">
        <Check size={26} strokeWidth={3} aria-hidden="true" />
      </span>
      <p className="mt-4 text-2xl font-bold">{title}</p>
      {children}
    </div>
  );
}
