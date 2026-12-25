import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { contactEmail } from "@/lib/email-layout";
import { AGREEMENT_INTRO_PARAGRAPHS, AGREEMENT_SECTIONS } from "@/lib/referral-agreement-content";

export const metadata: Metadata = {
  title: "Partner agreement",
  description: "The terms between NOBS AGENT and its commission-based partners.",
  alternates: { canonical: "/partner/agreement" },
};

export default function PartnerAgreementPage() {
  return (
    <>
      <PageHeader
        title="Referral Partner Agreement"
        lead="Non-exclusive and paid by commission. You agree to this when you become a partner. We then email you a copy with your name and the date, which you can also download from your partner page."
      />
      <div className="wrap section">
        <div className="max-w-[72ch] space-y-10 text-lg text-muted">
          <div className="space-y-4">
            {AGREEMENT_INTRO_PARAGRAPHS.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {AGREEMENT_SECTIONS.map((section) => (
            <section key={section.number}>
              <h2 className="mb-2 text-xl font-bold text-fg">
                {section.number}. {section.title}
              </h2>
              <div className="space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
          <p>
            Our{" "}
            <a href="/privacy" className="link">
              privacy policy
            </a>{" "}
            and{" "}
            <a href="/terms" className="link">
              terms
            </a>{" "}
            also apply to your account. Questions? Write to{" "}
            <a href={`mailto:${contactEmail()}`} className="link">
              {contactEmail()}
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
