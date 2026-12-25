"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export type PortalItem = {
  label: string;
  href: string;
  icon: ReactNode;
  /** Something new to look at. */
  badge?: number;
  /** Other addresses that belong under this entry. */
  also?: string[];
};

export type PortalGroup = { title?: string; items: PortalItem[] };

function Badge({ count }: { count: number }) {
  return (
    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-action px-1.5 text-sm font-bold text-on-action">
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * The menu of a signed-in area. On a computer it is a list down the side. On a
 * phone a short menu is one row you can swipe, and a long one opens when asked.
 */
export function PortalNav({ label, groups }: { label: string; groups: PortalGroup[] }) {
  const { tx } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLUListElement>(null);

  const items = groups.flatMap((group) => group.items);
  const home = items[0].href;
  const isCurrent = (item: PortalItem) =>
    [item.href, ...(item.also ?? [])].some(
      (address) => pathname === address || (address !== home && pathname.startsWith(`${address}/`)),
    );
  const current = items.find(isCurrent);
  const waiting = items.reduce((sum, item) => sum + (item.badge ?? 0), 0);
  const long = items.length > 7;

  // On a phone the entry you are on may be past the edge of the row.
  useEffect(() => {
    const here = row.current?.querySelector<HTMLElement>("[aria-current]");
    if (row.current && here) row.current.scrollLeft = here.offsetLeft - (row.current.clientWidth - here.offsetWidth) / 2;
  }, [pathname]);

  const entry = (item: PortalItem) => (
    <Link
      href={item.href}
      aria-current={isCurrent(item) ? "page" : undefined}
      onClick={() => setOpen(false)}
      className="chip w-full gap-2.5 lg:min-h-12 lg:rounded-xl lg:px-4 lg:shadow-none lg:hover:bg-field-strong lg:aria-[current=page]:hover:bg-(--chip-on,var(--color-fg))"
    >
      {item.icon}
      <span className="flex-1">{tx(item.label)}</span>
      {Boolean(item.badge) && <Badge count={item.badge!} />}
    </Link>
  );

  return (
    <nav aria-label={tx(label)} className="min-w-0">
      {long && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="btn btn-line w-full justify-between bg-raised lg:hidden"
        >
          <span className="flex items-center gap-3">
            {current?.icon}
            {tx(current?.label ?? label)}
          </span>
          <span className="flex items-center gap-3">
            {!open && waiting > 0 && <Badge count={waiting} />}
            <ChevronDown size={20} aria-hidden="true" className={open ? "rotate-180" : ""} />
          </span>
        </button>
      )}

      {long ? (
        <div className={`${open ? "mt-3 grid" : "hidden"} gap-4 lg:mt-0 lg:grid lg:gap-6`}>
          {groups.map((group) => (
            <div key={group.title ?? "top"}>
              {group.title && <p className="mb-1.5 font-bold text-muted lg:px-4">{tx(group.title)}</p>}
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:gap-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>{entry(item)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <ul
          ref={row}
          className="scrollbar-none -mx-[clamp(1.125rem,4vw,2.25rem)] flex gap-2 overflow-x-auto px-[clamp(1.125rem,4vw,2.25rem)] py-1 lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:p-0"
        >
          {items.map((item) => (
            <li key={item.href} className="shrink-0">
              {entry(item)}
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
