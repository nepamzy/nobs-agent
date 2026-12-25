"use client";

import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { QuestionList } from "@/components/question-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { faqGroups } from "@/lib/data/faq";
import { useLanguage } from "@/lib/i18n/language-context";

export function FaqContent() {
  const { t, tx } = useLanguage();

  return (
    <>
      <PageHeader title={t("faq_title")} lead={t("faq_desc")}>
        <div className="flex flex-wrap gap-3">
          <WhatsAppLink className="btn btn-action" message="Hello NOBS AGENT, I have a question.">
            {tx("Ask on WhatsApp")}
          </WhatsAppLink>
          <Link href="/contact" className="btn btn-line">
            {tx("Other ways to reach us")}
          </Link>
        </div>
      </PageHeader>
      <div className="wrap section space-y-16">
        {faqGroups.map((group) => (
          <section key={group.title} className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 className="display-md">{tx(group.title)}</h2>
            <QuestionList questions={group.questions} />
          </section>
        ))}
      </div>
    </>
  );
}
