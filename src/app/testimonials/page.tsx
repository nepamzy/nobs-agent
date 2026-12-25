import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getTestimonials } from "@/lib/data/clients";
import { getProjects } from "@/lib/data/projects";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";
import { cleanQuote, personName, testimonialFor } from "@/lib/quotes";
import { getServerLanguage, translateList } from "@/lib/translate-content";

export const metadata = pageMeta({
  title: "What clients say",
  description: "What clients say after working with NOBS AGENT, in their own words.",
  path: "/testimonials",
});

export default async function TestimonialsPage() {
  const [testimonials, projects, language] = await Promise.all([getTestimonials(), getProjects(), getServerLanguage()]);
  const quotes = await translateList(
    testimonials.map((t) => cleanQuote(t.quote)),
    language,
  );

  return (
    <>
      <PageHeader
        tone="lilac"
        title={<T>What clients say</T>}
        lead={<T>In their own words, and in full.</T>}
      />
      <div className="wrap pb-[clamp(3rem,2rem+4vw,6rem)]">
        {testimonials.map((t, i) => {
          const project = projects.find((p) => testimonialFor(p.title, [t]));
          return (
            <figure key={t.id} className="grid gap-5 border-b border-line py-10 lg:grid-cols-[1fr_3fr] lg:gap-12 lg:py-14">
              <figcaption>
                <span className="block text-xl font-bold">{personName(t.authorName)}</span>
                {t.authorRole && <span className="block text-muted">{personName(t.authorRole)}</span>}
                {project && (
                  <Link href={`/portfolio/${project.slug}`} className="link mt-2 inline-flex min-h-11 items-center">
                    <T>See the project</T>
                  </Link>
                )}
              </figcaption>
              <blockquote dir="auto" className="max-w-[62ch] text-xl leading-relaxed whitespace-pre-line">
                “{quotes[i]}”
              </blockquote>
            </figure>
          );
        })}
        {testimonials.length === 0 && (
          <p className="lead pt-12">
            <T>Nothing here yet.</T>{" "}
            <Link href="/portfolio" className="link">
              <T>See our work instead</T>
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
