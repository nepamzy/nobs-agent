"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { UserRound } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { LogoTripleTap } from "@/components/logo-triple-tap";
import { SiteSearch } from "@/components/site-search";
import { BRAND, mainNav } from "@/lib/content";
import { useLanguage } from "@/lib/i18n/language-context";
import { isPortalPath } from "@/lib/portal-path";

/** Where the account button leads, by role. */
export function portalHref(role: string | undefined) {
  if (!role) return "/login";
  if (role === "ADMIN" || role === "STAFF") return "/admin";
  return role === "REFERRER" ? "/partner" : "/dashboard";
}

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { tx } = useLanguage();
  const initial = session?.user.name?.trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-page print:hidden">
      <div className="wrap flex h-16 items-center gap-1 lg:h-[4.75rem]">
        <BackButton />
        <LogoTripleTap brand={BRAND} />

        <nav aria-label={tx("Main")} className="ms-8 hidden h-full items-stretch gap-1 lg:flex xl:ms-12">
          {mainNav.map((item) => {
            const here = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={here ? "page" : undefined}
                className="relative flex items-center px-3 font-semibold after:absolute after:inset-x-3 after:bottom-0 after:h-1 after:rounded-t-full hover:after:bg-line aria-[current=page]:after:bg-action"
              >
                {tx(item.label)}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto flex items-center gap-1 lg:gap-2">
          <SiteSearch />
          <Link
            href={portalHref(session?.user.role)}
            className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full font-semibold hover:bg-field-strong lg:rounded-xl lg:px-3"
          >
            {initial ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-on-brand dark:bg-lilac dark:text-on-lilac">
                {initial}
              </span>
            ) : (
              <UserRound size={22} className="lg:hidden" />
            )}
            <span className="sr-only lg:not-sr-only">{session ? tx("My account") : tx("Sign in")}</span>
          </Link>
          {!isPortalPath(pathname) && (
            <Link href="/start" className="btn btn-action btn-sm hidden lg:inline-flex">
              {tx("Start a project")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
