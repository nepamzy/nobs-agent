import { BadgeCheck } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

/**
 * The tag on a project NOBS AGENT owns itself (ticked in the admin). It floats
 * over the top right corner of the project's picture, so the picture's
 * wrapper has to be `relative`. `inline` puts it in the line instead, for the
 * small pictures of the short list.
 */
export function OwnedTag({ inline = false, className = "" }: { inline?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-brand font-bold text-on-brand ${
        inline
          ? "px-2.5 py-1 text-xs"
          : `pointer-events-none absolute top-3 z-10 px-3 py-1.5 text-sm shadow-[0_8px_24px_-10px_rgb(7_12_25/0.7)] ring-1 ring-white/15 sm:top-4 ${className || "end-3 sm:end-4"}`
      }`}
    >
      <BadgeCheck size={inline ? 14 : 16} className="shrink-0 text-action" aria-hidden="true" />
      <T>Owned by NOBS AGENT</T>
    </span>
  );
}
