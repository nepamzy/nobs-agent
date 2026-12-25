"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

export type InboxRow = { id: string; href: string; title: string; text: string; when: string; unread: number };
export type InboxTab = { label: string; empty: string; rows: InboxRow[] };

/** One list per kind of message, with one search box for all of them. */
export function InboxTabs({ tabs }: { tabs: InboxTab[] }) {
  // Opens on the first list that has something new.
  const [open, setOpen] = useState(() => Math.max(0, tabs.findIndex((tab) => tab.rows.some((row) => row.unread > 0))));
  const [query, setQuery] = useState("");

  const words = query.trim().toLowerCase();
  const found = (tab: InboxTab) =>
    words ? tab.rows.filter((row) => `${row.title} ${row.text}`.toLowerCase().includes(words)) : tab.rows;
  const rows = found(tabs[open]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab, i) => {
          const count = words ? found(tab).length : tab.rows.reduce((sum, row) => sum + row.unread, 0);
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setOpen(i)}
              aria-current={open === i ? "true" : undefined}
              className="chip"
            >
              {tab.label}
              {count > 0 && (
                <span className="rounded-full bg-action px-2 text-sm font-bold text-on-action">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="relative max-w-xl">
        <Search size={20} aria-hidden="true" className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="A name, or a word from the message"
          aria-label="Search the inbox"
          className="input ps-12"
        />
      </div>

      {rows.length === 0 ? (
        <p className="text-muted">{words ? "Nothing here matches that." : tabs[open].empty}</p>
      ) : (
        <ul className="glass divide-y divide-line rounded-2xl">
          {rows.map((row) => (
            <li key={row.id}>
              <Link href={row.href} className="flex items-center gap-4 p-4 hover:bg-field sm:px-5">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-bold">{row.title}</span>
                    <span className="text-sm text-muted">{row.when}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-muted">{row.text}</span>
                </span>
                {row.unread > 0 && (
                  <span className="rounded-full bg-action px-2 text-sm font-bold text-on-action">
                    <span className="sr-only">New: </span>
                    {row.unread}
                  </span>
                )}
                <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-muted rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
