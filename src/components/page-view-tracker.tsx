"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { startOfVisit } from "@/lib/came-from";
import { todayInNigeria } from "@/lib/nigeria-time";

const EXCLUDED_PREFIXES = ["/admin", "/dashboard", "/api"];
const STORAGE_KEY = "nobs_visitor";

// A random ID generated once per browser and reused for every page view
// that day, this is the actual fix for the "same person counted 4 times"
// bug. IP address was never a reliable way to recognize the same visitor,
// mobile carriers routinely rotate a phone's IP mid-session, so the same
// person browsing a few pages could get fingerprinted as several
// different visitors. A random ID stored in the browser doesn't have
// that problem, same browser, same ID, regardless of what the network
// does underneath it. It still rotates daily on purpose, so this never
// becomes a long-term identifier, only "was this the same visitor today."
function getOrCreateVisitorId(): string {
  const today = todayInNigeria();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { id: string; date: string };
      if (parsed.date === today && parsed.id) return parsed.id;
    }
  } catch {
    // fall through to generating a new one
  }

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, date: today }));
  } catch {
    // localStorage unavailable (private browsing, etc.), tracking still
    // works, it just won't dedupe as reliably for that visitor.
  }

  return id;
}

function reportDuration(pageViewId: string, startedAt: number) {
  const durationMs = Date.now() - startedAt;
  const payload = JSON.stringify({ id: pageViewId, durationMs });
  // sendBeacon is the right tool here specifically, it's designed to
  // reliably deliver a small payload even as the page is being torn
  // down, which a normal fetch often can't guarantee.
  if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
    navigator.sendBeacon("/api/track/duration", payload);
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const pageViewId = useRef<string | null>(null);
  const startedAt = useRef<number>(0);

  useEffect(() => {
    if (EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p))) return;

    startedAt.current = Date.now();
    pageViewId.current = null;

    const visitorId = getOrCreateVisitorId();

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, visitorId, from: startOfVisit() ?? undefined }),
      keepalive: true,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.id) pageViewId.current = data.id;
      })
      .catch(() => {});

    function handlePageHide() {
      if (pageViewId.current) reportDuration(pageViewId.current, startedAt.current);
    }
    window.addEventListener("pagehide", handlePageHide);

    // Covers in-app navigation between pages, pagehide only fires on a
    // real tab close or full page unload, not on Next.js client-side
    // routing, so this cleanup is what actually catches "visitor moved
    // from page A to page B."
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      if (pageViewId.current) reportDuration(pageViewId.current, startedAt.current);
    };
  }, [pathname]);

  return null;
}
