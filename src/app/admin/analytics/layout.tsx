"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Our own count", href: "/admin/analytics" },
  { label: "Google Analytics", href: "/admin/analytics/google" },
];

export default function VisitorsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div>
      <h1 className="display-md">Visitors</h1>
      <ul className="mt-5 mb-7 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} aria-current={pathname === tab.href ? "page" : undefined} className="chip">
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
