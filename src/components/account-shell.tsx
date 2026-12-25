import type { ReactNode } from "react";
import { FormPage } from "@/components/form-page";
import { TickList } from "@/components/tick-list";
import { T } from "@/lib/i18n/language-context";

/** The sign-in, sign-up and password pages. */
export function AccountShell({
  title,
  lead,
  points,
  children,
}: {
  title: string;
  lead?: string;
  points?: string[];
  children: ReactNode;
}) {
  return (
    <FormPage
      title={title}
      lead={lead && <T>{lead}</T>}
      below={points && <TickList items={points} className="max-w-[42ch] text-lg" />}
    >
      <div className="on-paper rounded-3xl p-5 sm:p-8">{children}</div>
    </FormPage>
  );
}
