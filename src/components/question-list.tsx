import { Plus } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

// Questions that open one at a time or all together. The answers are always in
// the page itself, so search engines and slow phones get them too.
export function QuestionList({ questions }: { questions: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {questions.map(({ q, a }) => (
        <details key={q} className="group border-b border-line">
          <summary className="flex min-h-16 list-none items-center justify-between gap-5 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
            <T>{q}</T>
            <Plus size={22} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <p className="max-w-[65ch] pb-6 text-muted">
            <T>{a}</T>
          </p>
        </details>
      ))}
    </div>
  );
}
