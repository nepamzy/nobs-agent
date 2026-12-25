import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskSection } from "@/components/ask-section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { HowItGoes } from "@/components/how-it-goes";
import { days } from "@/components/home/days";
import { RecordBookDemo } from "@/components/home/record-book-demo";
import { JsonLd } from "@/components/json-ld";
import { PackageIllustration } from "@/components/package-illustration";
import { ProjectLinks } from "@/components/project-links";
import { ProjectPicture } from "@/components/project-picture";
import { QuestionList } from "@/components/question-list";
import { TickList } from "@/components/tick-list";
import { TryAssistant } from "@/components/try-assistant";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getTestimonials, type TestimonialRecord } from "@/lib/data/clients";
import { costQuestion } from "@/lib/data/faq";
import { getProjects, type Project } from "@/lib/data/projects";
import { getSector, sectors } from "@/lib/data/sectors";
import { getSiteUrl } from "@/lib/env";
import { T } from "@/lib/i18n/language-context";
import { packageSlug } from "@/lib/package-slug";
import { pageMeta, posterToShare } from "@/lib/page-meta";
import { projectName } from "@/lib/project-name";
import { personName, shortQuote, testimonialFor } from "@/lib/quotes";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
// No "dynamicParams = false" here: after refreshSite() it would turn these pages into 404s.

export function generateStaticParams() {
  return sectors.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const sector = getSector((await params).slug);
  if (!sector) return {};
  return pageMeta({
    title: sector.metaTitle,
    description: sector.metaDescription,
    path: `/for/${sector.slug}`,
    picture: posterToShare(sector.service),
  });
}

// One page for each kind of business: what the system does for them, what it
// looks like on an ordinary day, what we built like it and what people ask.
export default async function SectorPage({ params }: Params) {
  const sector = getSector((await params).slug);
  if (!sector) notFound();

  const [everything, testimonials] = await Promise.all([getProjects(), getTestimonials()]);
  const projects = sector.projects.flatMap((slug) => everything.find((p) => p.slug === slug) ?? []);
  const day = days.find((d) => d.id === sector.day);
  const questions = [costQuestion, ...sector.questions];
  const siteUrl = getSiteUrl();

  // The poster of its package shows another trade, so our own project takes its place.
  const inHeader = sector.slug === "ngos" ? projects[0] : undefined;
  const below = inHeader ? [] : projects;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: sector.service,
          description: sector.metaDescription,
          url: `${siteUrl}/for/${sector.slug}`,
          image: `${siteUrl}${posterToShare(sector.service).url}`,
          areaServed: { "@type": "Country", name: "Nigeria" },
          provider: { "@id": `${siteUrl}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: sector.questions.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />

      <header className="on-brand">
        <div className="wrap grid gap-x-14 gap-y-10 pt-[clamp(1.5rem,1rem+2.5vw,3.25rem)] pb-[clamp(2.75rem,1.75rem+4vw,5rem)] lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Packages", href: "/pricing" },
                { label: sector.name },
              ]}
            />
            <h1 className="display-lg">
              <T>{sector.headline}</T>
            </h1>
            <p className="lead mt-5 max-w-[48ch]">
              <T>{sector.lead}</T>
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/start?for=${sector.slug}`} className="btn btn-action">
                <T>Plan yours</T>
              </Link>
              <WhatsAppLink
                className="btn btn-line"
                message="Hello NOBS AGENT, I run {business}. I want to ask about this: {package}."
                values={{ business: sector.run, package: sector.service }}
              >
                <T>Ask on WhatsApp</T>
              </WhatsAppLink>
            </div>
            <p className="mt-6 font-semibold">
              <T>{sector.timeline}</T>
            </p>
          </div>
          {inHeader ? (
            <figure>
              <ProjectPicture project={inHeader} sizes="(max-width: 1024px) 92vw, 40rem" priority />
              <figcaption className="mt-3 flex flex-wrap items-center gap-x-4">
                {projectName(inHeader.title).name}
                <ProjectLinks slug={inHeader.slug} name={projectName(inHeader.title).name} liveUrl={inHeader.liveUrl} />
              </figcaption>
            </figure>
          ) : (
            <PackageIllustration
              name={sector.service}
              sizes="(min-width: 1024px) 40rem, 92vw"
              className="rounded-2xl"
              first
            />
          )}
        </div>
      </header>

      <section className="wrap section grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 className="display-md">
            <T>What it does for you</T>
          </h2>
          <p className="mt-4 max-w-[36ch] text-muted">
            <T>Take all of it, or start with one and add the rest later.</T>
          </p>
          <Link href={`/pricing#${packageSlug(sector.service)}`} className="link mt-3 inline-flex min-h-11 items-center">
            <T>Everything in this package</T>
          </Link>
        </div>
        <dl className="border-t-2 border-fg">
          {sector.tasks.map((task) => (
            <div key={task.title} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[1fr_1.35fr]">
              <dt className="text-xl leading-snug font-bold">
                <T>{task.title}</T>
              </dt>
              <dd className="text-lg text-muted">
                <T>{task.text}</T>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {day && (
        <section className="on-blaze">
          <div className="wrap section grid gap-x-10 gap-y-10 lg:grid-cols-[1fr_38rem] lg:items-center">
            <div>
              <h2 className="display-lg">
                <T>What happens when someone pays</T>
              </h2>
              <p className="lead mt-5 max-w-[44ch]">
                <T>
                  The phone is what your customer sees. The book is what you write by hand today, and what the system
                  writes for you instead.
                </T>
              </p>
            </div>
            <RecordBookDemo day={day} />
          </div>
        </section>
      )}

      {below.length > 0 && <Built projects={below} testimonials={testimonials} />}

      <section className="on-lilac">
        <div className="wrap section grid gap-x-16 gap-y-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <h2 className="display-lg">
              <T>It answers when you can’t</T>
            </h2>
            <p className="lead mt-5 max-w-[50ch]">
              <T>
                Every package comes with an assistant that replies from your own information and calls a person when it
                isn’t sure.
              </T>
            </p>
            <div className="mt-7">
              <TryAssistant />
            </div>
          </div>
          <TickList items={sector.assistant} className="text-lg" />
        </div>
      </section>

      <HowItGoes />

      <section className="bg-tint">
        <div className="wrap section grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h2 className="display-md">
              <T>What people ask us first</T>
            </h2>
            <WhatsAppLink
              className="link mt-4 inline-flex min-h-11 items-center gap-2"
              message="Hello NOBS AGENT, I run {business} and I have a question."
              values={{ business: sector.run }}
            >
              <T>Ask something else</T>
            </WhatsAppLink>
          </div>
          <QuestionList questions={questions} />
        </div>
      </section>

      <AskSection example={sector.example} />

      <nav aria-labelledby="other-businesses" className="wrap py-12 lg:py-16">
        <h2 id="other-businesses" className="text-xl font-bold">
          <T>You run something else?</T>
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {sectors
            .filter((other) => other.slug !== sector.slug)
            .map((other) => (
              <li key={other.slug}>
                <Link href={`/for/${other.slug}`} className="chip">
                  <T>{other.name}</T>
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}

/** Our own projects of this kind, with what the client said about them. */
function Built({ projects, testimonials }: { projects: Project[]; testimonials: TestimonialRecord[] }) {
  const alone = projects.length === 1;
  return (
    <section className="wrap section">
      <h2 className="display-lg max-w-3xl">
        <T>Something like it that we built</T>
      </h2>
      <ul className={`mt-10 grid gap-x-14 gap-y-14 ${alone ? "" : "md:grid-cols-2"}`}>
        {projects.map((project) => {
          const { name, kind } = projectName(project.title);
          const said = testimonialFor(project.title, testimonials);
          return (
            <li key={project.slug} className={alone ? "grid gap-x-14 gap-y-6 lg:grid-cols-[1.4fr_1fr] lg:items-center" : ""}>
              <Link href={`/portfolio/${project.slug}`} tabIndex={-1} aria-hidden="true">
                <ProjectPicture project={project} sizes={alone ? "(max-width: 1024px) 92vw, 44rem" : "(max-width: 768px) 92vw, 36rem"} />
              </Link>
              <div className={alone ? "" : "mt-5"}>
                <div dir="auto">
                  <h3 className="text-2xl leading-tight font-bold">{name}</h3>
                  {kind && <p className="mt-1 font-semibold">{kind}</p>}
                  <p className="mt-3 max-w-[60ch] text-lg text-muted">{project.summary}</p>
                </div>
                {said && (
                  <blockquote dir="auto" className="mt-5 border-s-4 border-action ps-5">
                    <p className="text-lg font-semibold">“{shortQuote(said.quote)}”</p>
                    <footer className="mt-2 text-muted">
                      {personName(said.authorName)}, {personName(said.authorRole)}
                    </footer>
                  </blockquote>
                )}
                <ProjectLinks slug={project.slug} name={name} liveUrl={project.liveUrl} className="mt-3" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
