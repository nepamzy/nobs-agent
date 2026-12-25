import type { ReactNode } from "react";
import { T } from "@/lib/i18n/language-context";

/**
 * A page with one form or one thing to do: what it is on one side, the form on
 * the other. On a phone the form comes right after the words that explain it,
 * and `below` after the form.
 */
export function FormPage({
  title,
  lead,
  intro,
  below,
  tone = "bg-tint",
  columns = "lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]",
  children,
}: {
  title: string;
  lead?: ReactNode;
  /** More of the introduction, above the form on a phone. */
  intro?: ReactNode;
  below?: ReactNode;
  tone?: string;
  columns?: string;
  children: ReactNode;
}) {
  return (
    <section className={tone}>
      <div
        className={`wrap grid gap-x-16 gap-y-8 pt-[clamp(2.25rem,1.25rem+3.5vw,4.5rem)] pb-[clamp(3rem,2rem+4vw,6rem)] lg:min-h-[40rem] lg:grid-rows-[auto_1fr] ${columns}`}
      >
        <header>
          <h1 className="display-lg max-w-[15ch]">
            <T>{title}</T>
          </h1>
          {lead && <p className="lead mt-5 max-w-[44ch]">{lead}</p>}
          {intro}
        </header>
        <div className="min-w-0 self-start lg:col-start-2 lg:row-span-2 lg:row-start-1">{children}</div>
        {below}
      </div>
    </section>
  );
}
