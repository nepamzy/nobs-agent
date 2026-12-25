"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import type { Notice } from "@/lib/data/notice";
import { useLanguage } from "@/lib/i18n/language-context";
import { isPortalPath } from "@/lib/portal-path";

const DISMISSED_KEY = "nobs_notice_closed";

// The strip is in the page from the start, so nothing jumps when it appears.
// The small script in the root layout hides it before the first paint for
// anyone who has closed it (see html[data-strip="off"] in globals.css).
export function AnnouncementBanner({ notice }: { notice: Notice }) {
  const pathname = usePathname();
  const { t, tx } = useLanguage();

  if (notice.mode === "none" || isPortalPath(pathname)) return null;

  function handleDismiss() {
    try {
      localStorage.setItem(DISMISSED_KEY, notice.id);
    } catch {
      // Private window: it comes back on the next visit.
    }
    document.documentElement.dataset.strip = "off";
  }

  return (
    <div className="strip bg-lilac text-on-lilac print:hidden">
      <div className="wrap flex min-h-11 items-center justify-center gap-2">
        <Link href={notice.href} className="py-2 text-center text-sm font-semibold underline underline-offset-4">
          {notice.mode === "own" ? notice.text : t("banner_accepting")}
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={tx("Close this notice")}
          className="-me-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
