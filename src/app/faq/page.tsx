import { JsonLd } from "@/components/json-ld";
import { FaqContent } from "@/components/sections/faq-content";
import { allQuestions } from "@/lib/data/faq";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Questions people ask us",
  description:
    "What a website or portal costs, how long it takes, how you pay, who owns it and what happens after launch.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: allQuestions.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <FaqContent />
    </>
  );
}
