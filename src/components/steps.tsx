import { Check } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

/** Where something stands on the way to the end: a project, an application. */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid gap-1 sm:auto-cols-fr sm:grid-flow-col sm:gap-3">
      {steps.map((step, i) => {
        const reached = i <= current;
        return (
          <li
            key={step}
            aria-current={i === current ? "step" : undefined}
            className={`flex min-h-10 items-center gap-2 border-s-4 ps-3 sm:min-h-0 sm:border-s-0 sm:border-t-4 sm:ps-0 sm:pt-2.5 ${
              reached ? "border-good" : "border-line"
            } ${i === current ? "font-bold" : reached ? "" : "text-muted"}`}
          >
            <T>{step}</T>
            {i < current && <Check size={18} strokeWidth={3} className="shrink-0 text-good" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
