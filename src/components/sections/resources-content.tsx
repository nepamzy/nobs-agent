"use client";

import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/language-context";

const guides = [
  { id: 2, href: "/blog/how-to-brief-a-developer-properly" },
  { id: 5, href: "/blog/the-real-cost-of-a-cheap-website" },
  { id: 3, href: "/blog/why-school-portals-fail-in-year-two" },
  { id: 4, href: "/blog/paystack-vs-flutterwave-vs-stripe" },
  { id: 6, href: "/blog/why-you-need-a-whatsapp-button-not-just-a-contact-form" },
  { id: 1, href: "/about" },
];

export function ResourcesContent() {
  const { t } = useLanguage();
  return (
    <>
      <PageHeader title={t("resources_title")} />
      <ul className="wrap pb-[clamp(3rem,2rem+4vw,6rem)]">
        {guides.map((guide) => (
          <li key={guide.id} className="border-b border-line">
            <Link
              href={guide.href}
              className="grid gap-2 py-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16 hover:[&_h2]:underline"
            >
              <h2 className="text-2xl leading-snug font-bold decoration-2 underline-offset-4">{t(`res${guide.id}_title`)}</h2>
              <p className="max-w-[56ch] text-lg text-muted">{t(`res${guide.id}_desc`)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
