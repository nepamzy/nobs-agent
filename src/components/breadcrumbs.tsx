import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { getSiteUrl } from "@/lib/env";
import { T } from "@/lib/i18n/language-context";

/** The way back up, for people and for search results. */
export function Breadcrumbs({
  items,
  className = "",
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  const siteUrl = getSiteUrl();
  const parents = items.slice(0, -1);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.label,
            ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
          })),
        }}
      />
      <nav aria-labelledby="way-back" className={`mb-3 ${className}`}>
        <span id="way-back" hidden>
          <T>You are here</T>
        </span>
        <ol className="flex flex-wrap items-center gap-x-2 text-muted">
          {parents.map((item, i) => (
            <li key={item.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              <Link href={item.href ?? "/"} className="inline-flex min-h-10 items-center hover:text-fg hover:underline">
                <T>{item.label}</T>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
