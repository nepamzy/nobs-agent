import { PageHeader } from "@/components/page-header";
import { pageMeta } from "@/lib/page-meta";
import { getServerLanguage, translateList } from "@/lib/translate-content";
import { TERMS_SECTIONS, TERMS_INTRO, TERMS_VERSION_DATE } from "@/lib/terms-content";

export const metadata = pageMeta({
  title: "Terms of Service",
  description: "The terms governing engagements with NOBS AGENT.",
  path: "/terms",
});

// Full legal text, not a marketing summary — this is the exact document a
// client ticks "I agree" to on the booking form (see TermsPanel), so it
// has to be the real thing, not a shortened version of it.
const sections = TERMS_SECTIONS.map((s) => ({
  heading: `${s.number}. ${s.title}`,
  body: s.paragraphs.join(" "),
}));

// Same reasoning as the privacy policy: legal text is live-translated,
// not hand-written per language, real legal weight deserves that
// caution rather than a quick hand translation.
export default async function TermsPage() {
  const language = await getServerLanguage();
  const intro = await translateList(TERMS_INTRO, language);
  const headings = await translateList(sections.map((s) => s.heading), language);
  const bodies = await translateList(sections.map((s) => s.body), language);
  const title = (await translateList(["Terms of Service"], language))[0];
  const lastUpdated = (await translateList([`Version dated ${TERMS_VERSION_DATE}`], language))[0];

  return (
    <>
      <PageHeader title={title} lead={lastUpdated} />
      <div className="wrap section">
        <div className="max-w-[72ch] space-y-10 text-lg text-muted">
          <div className="space-y-4">
          {intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          </div>
          {headings.map((heading, i) => (
            <section key={heading}>
              <h2 className="mb-2 text-xl font-bold text-fg">{heading}</h2>
              <p>{bodies[i]}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
