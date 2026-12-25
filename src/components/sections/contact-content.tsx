"use client";

import Link from "next/link";
import { CalendarDays, Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { contactDetails } from "@/lib/contact-details";
import { useLanguage } from "@/lib/i18n/language-context";

const next = [
  {
    title: "A person replies",
    text: "Within one business day. Not a machine, and not a price list.",
  },
  {
    title: "We talk",
    text: "A free call by video or phone, or we meet in person. You tell us how the business runs and what is giving you stress.",
  },
  {
    title: "You get a price and a date",
    text: "One fixed price and a timeline, in a written proposal. Nothing starts before you agree.",
  },
];

export function ContactContent() {
  const { tx } = useLanguage();
  const { email, phone, phoneHref } = contactDetails();
  const way = "flex min-h-14 items-center gap-3.5 rounded-xl px-4 text-lg font-bold";

  return (
    <>
      <section className="on-blaze">
        <div className="wrap grid gap-10 pt-[clamp(2.25rem,1.25rem+3.5vw,4.5rem)] pb-[clamp(3rem,2rem+4vw,6rem)] lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h1 className="display-lg">{tx("Talk to us")}</h1>
            <p className="lead mt-5 max-w-[44ch]">
              {tx("Use whichever is easiest for you. You don’t need an account to reach us.")}
            </p>
            <ul className="mt-8 grid max-w-md gap-2.5">
              <li>
                <WhatsAppLink
                  className={`${way} bg-brand text-white dark:bg-action dark:text-on-action`}
                  iconSize={24}
                  message="Hello NOBS AGENT, I want to ask about a project."
                />
              </li>
              {phone && (
                <li>
                  <a href={phoneHref} className={`${way} shadow-[inset_0_0_0_2px_var(--color-edge)]`}>
                    <Phone size={22} aria-hidden="true" />
                    <span>
                      {tx("Call")} <span dir="ltr">{phone}</span>
                    </span>
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${email}`} className={`${way} break-all shadow-[inset_0_0_0_2px_var(--color-edge)]`}>
                  <Mail size={22} aria-hidden="true" className="shrink-0" />
                  {email}
                </a>
              </li>
              <li>
                <Link href="/booking" className={`${way} shadow-[inset_0_0_0_2px_var(--color-edge)]`}>
                  <CalendarDays size={22} aria-hidden="true" />
                  {tx("Pick a time for a free call")}
                </Link>
              </li>
            </ul>
            <p className="mt-7 max-w-[44ch]">
              {tx("Nobert is on WhatsApp from 4pm to 5am every day. We are in Kaduna, Nigeria, and work with clients anywhere.")}
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <section className="wrap section">
        <h2 className="display-md">{tx("What happens next")}</h2>
        <ol className="mt-9 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {next.map((step, i) => (
            <li key={step.title} className="border-t-2 border-fg pt-4">
              <span aria-hidden="true" className="font-display text-[2.75rem] leading-none">
                {i + 1}
              </span>
              <h3 className="mt-3 text-xl font-bold">{tx(step.title)}</h3>
              <p className="mt-2 text-muted">{tx(step.text)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
