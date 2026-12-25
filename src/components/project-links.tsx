import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

/** The two ways into a project: the site itself, and how it was built. */
export function ProjectLinks({
  slug,
  name,
  liveUrl,
  className = "",
}: {
  slug: string;
  name: string;
  liveUrl?: string;
  className?: string;
}) {
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-0 sm:gap-x-6 ${className}`}>
      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link inline-flex min-h-11 items-center gap-1"
        >
          <T>Open the site</T>
          <ArrowUpRight size={18} aria-hidden="true" />
          <span className="sr-only">{name}</span>
        </a>
      )}
      <Link href={`/portfolio/${slug}`} className="link inline-flex min-h-11 items-center">
        <T>How we built it</T>
        <span className="sr-only">: {name}</span>
      </Link>
    </p>
  );
}
