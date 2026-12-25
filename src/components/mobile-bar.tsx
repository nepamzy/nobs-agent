"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Briefcase, House, Menu, MessageCircleQuestion, PencilLine, X } from "lucide-react";
import { portalHref } from "@/components/site-header";
import { LanguageChoice } from "@/components/language-choice";
import { Modal } from "@/components/modal";
import { openAssistant } from "@/components/site-assistant";
import { ThemeToggle } from "@/components/theme-toggle";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { menuNav } from "@/lib/content";
import { useLanguage } from "@/lib/i18n/language-context";
import { isPortalPath } from "@/lib/portal-path";

const item =
  "flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold text-fg aria-[current=page]:text-accent";

// The phone's bottom bar: the five things a visitor comes for, in reach of a
// thumb. The portals have their own menu, so it stays out of there.
export function MobileBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { tx } = useLanguage();
  const [open, setOpen] = useState(false);

  if (isPortalPath(pathname)) return null;

  const here = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)) ? "page" : undefined;
  const close = () => setOpen(false);

  return (
    <>
      <div className="h-[calc(4.25rem+env(safe-area-inset-bottom))] lg:hidden print:hidden" aria-hidden="true" />
      <nav
        aria-label={tx("Quick links")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-page pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
      >
        <ul className="mx-auto grid h-[4.25rem] max-w-lg grid-cols-5">
          <li>
            <Link href="/" aria-current={here("/")} className={item}>
              <House size={23} />
              {tx("Home")}
            </Link>
          </li>
          <li>
            <Link href="/portfolio" aria-current={here("/portfolio")} className={item}>
              <Briefcase size={23} />
              {tx("Work")}
            </Link>
          </li>
          <li>
            <Link href="/start" aria-current={here("/start")} className={item}>
              <span className="-mt-4 flex h-11 w-14 items-center justify-center rounded-2xl bg-action text-on-action">
                <PencilLine size={23} />
              </span>
              {tx("Start")}
            </Link>
          </li>
          <li>
            <WhatsAppLink className={item} iconSize={23} message="Hello NOBS AGENT, I want to ask about a project.">
              WhatsApp
            </WhatsAppLink>
          </li>
          <li>
            <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={`${item} w-full`}>
              <Menu size={23} />
              {tx("Menu")}
            </button>
          </li>
        </ul>
      </nav>

      <Modal open={open} onClose={close} label={tx("Menu")} className="modal-full">
        <div className="on-brand flex min-h-full flex-col px-5 pb-8">
          <div className="flex h-16 items-center justify-between">
            <Link href={portalHref(session?.user.role)} onClick={close} className="link">
              {session ? tx("My account") : tx("Sign in")}
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label={tx("Close menu")}
              className="-me-2.5 flex h-11 w-11 items-center justify-center rounded-full"
            >
              <X size={26} />
            </button>
          </div>

          <ul className="mt-2">
            {menuNav.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={here(link.href)}
                  className="block py-3 font-display text-[1.75rem] leading-tight aria-[current=page]:text-lilac"
                >
                  {tx(link.label)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-7 grid gap-3">
            <Link href="/start" onClick={close} className="btn btn-action">
              {tx("Start a project")}
            </Link>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                close();
                openAssistant();
              }}
            >
              <MessageCircleQuestion size={20} />
              {tx("Ask our assistant")}
            </button>
          </div>

          <div className="mt-8 grid gap-3">
            <LanguageChoice />
            <div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
