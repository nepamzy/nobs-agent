"use client";

import { CompanyNumbers } from "@/components/company-numbers";
import { FounderPhoto } from "@/components/founder-photo";
import { PageHeader } from "@/components/page-header";
import type { Founder } from "@/lib/data/founder";
import { useLanguage } from "@/lib/i18n/language-context";

export function AboutContent({ founder, clientCount }: { founder: Founder; clientCount: number }) {
  const { t, tx } = useLanguage();

  const bring = [
    { title: "We take it from start to finish", text: t("about_bring_p1") },
    { title: "We build it properly", text: t("about_bring_p2") },
    { title: "Money and safety come built in", text: t("about_bring_p3") },
    { title: "Your staff can run it", text: t("about_bring_p4") },
  ];
  const profiles = [
    { label: "GitHub", href: founder.githubUrl },
    { label: "LinkedIn", href: founder.linkedinUrl },
  ].filter((p): p is { label: string; href: string } => Boolean(p.href));

  return (
    <>
      <PageHeader tone="lilac" title={t("about_title")} lead={t("about_team_p1")} />

      <section className="wrap section">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <p className="max-w-[40ch] text-[clamp(1.375rem,1.1rem+1.2vw,1.875rem)] leading-snug font-semibold text-pretty">
            {t("about_p1")}
          </p>
          <div className="space-y-5 text-lg text-muted">
            <p>{t("about_p2")}</p>
            <p>{t("about_p3")}</p>
          </div>
        </div>
        <div className="mt-14 border-t border-line pt-10 lg:mt-20">
          <CompanyNumbers clientCount={clientCount} />
        </div>
      </section>

      <section className="on-brand">
        <div className="wrap section grid gap-10 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-center lg:gap-20">
          <FounderPhoto url={founder.photoUrl} name={founder.name} />
          <div>
            <h2 className="display-lg">{founder.name}</h2>
            <p className="mt-3 text-xl font-semibold">{t("about_lead_caption")}</p>
            <p className="lead mt-6 max-w-[52ch]">{t("about_lead_text")}</p>
            <p className="lead mt-4 max-w-[52ch]">{t("about_team_p2")}</p>
            {profiles.length > 0 && (
              <p className="mt-7 flex flex-wrap gap-x-7">
                {profiles.map((p) => (
                  <a
                    key={p.href}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link inline-flex min-h-11 items-center"
                  >
                    {p.label}
                  </a>
                ))}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="display-md">{t("about_bring_title")}</h2>
        <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {bring.map((part) => (
            <div key={part.title} className="border-t-2 border-fg pt-4">
              <h3 className="text-xl font-bold">{tx(part.title)}</h3>
              <p className="mt-2 max-w-[62ch] text-muted">{part.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
