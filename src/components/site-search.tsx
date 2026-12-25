"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, X, CornerDownLeft } from "lucide-react";
import { Modal } from "@/components/modal";
import { useLanguage } from "@/lib/i18n/language-context";
import { siteMapFor, type SiteMapEntry } from "@/lib/site-map";

const OPEN = "nobs:open-search";

/** A button elsewhere on a page that opens the search in the header. */
export function SearchButton({ className }: { className?: string }) {
  const { tx } = useLanguage();
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN))} className={className}>
      {tx("Search the site")}
    </button>
  );
}

export function SiteSearch() {
  const { data: session } = useSession();
  const { tx } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => siteMapFor(session?.user.role), [session?.user.role]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    // Pages whose name has the words come before pages that only relate to them.
    const inName = (e: SiteMapEntry) => `${tx(e.label)} ${e.label}`.toLowerCase().includes(q);
    const related = (e: SiteMapEntry) => `${tx(e.section)} ${e.section} ${e.words ?? ""} ${e.href}`.toLowerCase().includes(q);
    return [...entries.filter(inName), ...entries.filter((e) => !inName(e) && related(e))];
  }, [entries, query, tx]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const go = (entry: SiteMapEntry) => {
    close();
    router.push(entry.href);
  };

  // Cmd+K / Ctrl+K opens the palette from anywhere on the site.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    const show = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN, show);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const entry = results[activeIndex];
      if (entry) go(entry);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={tx("Search the site")}
        title={`${tx("Search the site")} (Ctrl K)`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-field-strong"
      >
        <Search size={21} />
      </button>

      <Modal open={open} onClose={close} label={tx("Search the site")} className="mt-[12dvh] mb-auto max-w-xl">
        <div className="flex items-center gap-3 border-b border-line ps-5 pe-2">
          <Search size={20} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            aria-label={tx("Search the site")}
            placeholder={tx("Type a word, like school or prices")}
            className="h-16 w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={close}
            aria-label={tx("Close search")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-field-strong"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[55dvh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-muted">
              {tx("Nothing found for “{query}”. Try a shorter word.", { query })}
            </p>
          ) : (
            results.map((entry, i) => (
              <button
                key={entry.href}
                type="button"
                onClick={() => go(entry)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start ${
                  i === activeIndex ? "bg-field-strong" : ""
                }`}
              >
                <span className="font-semibold">{tx(entry.label)}</span>
                <span className="flex items-center gap-2 text-sm text-muted">
                  {tx(entry.section)}
                  {i === activeIndex && <CornerDownLeft size={16} className="shrink-0 rtl:-scale-x-100" />}
                </span>
              </button>
            ))
          )}
        </div>
      </Modal>
    </>
  );
}
