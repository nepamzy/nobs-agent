import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";

const tones = {
  plain: "border-b border-line",
  blaze: "on-blaze",
  brand: "on-brand",
  lilac: "on-lilac",
};

/** The top of every inner page: what it is, in the reader's words. */
export function PageHeader({
  title,
  lead,
  tone = "plain",
  crumbs,
  children,
}: {
  title: ReactNode;
  lead?: ReactNode;
  tone?: keyof typeof tones;
  /** Only for pages below another page: a project, a post, a role. */
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <header className={tones[tone]}>
      <div className="wrap pt-[clamp(2.25rem,1.25rem+3.5vw,4.5rem)] pb-[clamp(2.5rem,1.5rem+3.5vw,4.75rem)]">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="display-lg max-w-[24ch]">{title}</h1>
        {lead && <p className="lead mt-5 max-w-[60ch]">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}
