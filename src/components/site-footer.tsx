"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { AskSection } from "@/components/ask-section";
import { LanguageChoice } from "@/components/language-choice";
import { ThemeToggle } from "@/components/theme-toggle";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { contactDetails } from "@/lib/contact-details";
import { BRAND, footerNav } from "@/lib/content";
import { useLanguage } from "@/lib/i18n/language-context";
import { isPortalPath } from "@/lib/portal-path";

// Pages that already end with, or are, a way to get in touch.
const NO_INVITE = ["/", "/start", "/booking", "/contact", "/login", "/signup", "/forgot-password", "/privacy", "/terms"];

function hasInvite(pathname: string) {
  if (NO_INVITE.includes(pathname)) return false;
  return !["/pay/", "/invoice/", "/receipt/", "/reset-password/", "/review/", "/careers", "/for/", "/partner/"].some((p) =>
    pathname.startsWith(p),
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const { tx } = useLanguage();
  const { email, phone, phoneHref } = contactDetails();

  const settings = (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <LanguageChoice />
      <ThemeToggle />
    </div>
  );

  // Signed in, the page itself is what matters, so only the settings follow it.
  if (isPortalPath(pathname)) {
    return (
      <footer className="on-brand dark:bg-brand-deep print:hidden">
        <div className="wrap py-8">{settings}</div>
      </footer>
    );
  }

  return (
    <div className="print:hidden">
      {hasInvite(pathname) && (
        // The "page not found" page has no address of its own, so it asks for this in its markup.
        <div className="[body:has([data-no-invite])_&]:hidden">
          <AskSection />
        </div>
      )}

      <footer className="on-brand dark:bg-brand-deep">
        <div className="wrap py-14 lg:py-20">
          <p className="display-md max-w-xl">{tx("Real systems, not templates.")}</p>

          <div className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-[1.25fr_2fr] lg:gap-x-16">
            <ul className="grid content-start gap-1">
              <li>
                <WhatsAppLink className="inline-flex min-h-11 items-center gap-3 font-semibold hover:underline" />
              </li>
              {phone && (
                <li>
                  <a href={phoneHref} className="inline-flex min-h-11 items-center gap-3 font-semibold hover:underline">
                    <Phone size={20} className="shrink-0" />
                    <span dir="ltr">{phone}</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-h-11 items-center gap-3 break-all font-semibold hover:underline"
                >
                  <Mail size={20} className="shrink-0" />
                  {email}
                </a>
              </li>
              <li className="flex min-h-11 items-center gap-3 text-muted">
                <MapPin size={20} className="shrink-0" />
                {tx("Kaduna, Nigeria")}
              </li>
            </ul>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
              {footerNav.map((group) => (
                <div key={group.title}>
                  <h2 className="font-bold">{tx(group.title)}</h2>
                  <ul className="mt-1.5">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-flex min-h-10 items-center text-muted hover:text-fg hover:underline"
                        >
                          {tx(link.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-line pt-7">{settings}</div>
          <p className="mt-7 text-sm text-muted">
            © {new Date().getFullYear()} {BRAND}
          </p>
        </div>
      </footer>
    </div>
  );
}
