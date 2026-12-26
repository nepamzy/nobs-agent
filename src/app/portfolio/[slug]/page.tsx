import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { ProjectGallery } from "@/components/project-gallery";
import { ProjectPicture } from "@/components/project-picture";
import { RichText } from "@/components/rich-text";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getTestimonials } from "@/lib/data/clients";
import { portfolioOrder, projectScreen } from "@/lib/data/project-screens";
import { getAllProjectSlugs, getProjectBySlug, getProjects } from "@/lib/data/projects";
import { sectors } from "@/lib/data/sectors";
import { getSiteUrl } from "@/lib/env";
import { T } from "@/lib/i18n/language-context";
import { pageMeta, projectToShare } from "@/lib/page-meta";
import { projectName } from "@/lib/project-name";
import { cleanQuote, personName, testimonialFor } from "@/lib/quotes";
import { getServerLanguage, translateFields } from "@/lib/translate-content";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  const { name, kind } = projectName(project.title);
  return pageMeta({
    title: kind ? `${name}: ${kind}` : name,
    description: project.summary,
    path: `/portfolio/${slug}`,
    picture: projectToShare(project),
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [language, testimonials, projects] = await Promise.all([getServerLanguage(), getTestimonials(), getProjects()]);
  const said = testimonialFor(project.title, testimonials);
  const { name, kind } = projectName(project.title);
  const text = await translateFields(
    {
      summary: project.summary,
      problem: project.problem,
      solution: project.solution,
      results: project.results,
      quote: said ? cleanQuote(said.quote) : "",
    },
    language,
  );

  const screen = projectScreen(project);
  // Each kind of business lists the project closest to it first.
  const [sector] = sectors
    .filter((s) => s.projects.includes(slug))
    .sort((a, b) => a.projects.indexOf(slug) - b.projects.indexOf(slug));
  const ordered = portfolioOrder(projects);
  const here = ordered.findIndex((p) => p.slug === slug);
  const next = [1, 2].map((step) => ordered[(here + step) % ordered.length]).filter((p) => p && p.slug !== slug);

  const story = [
    { title: "The problem", body: text.problem },
    { title: "What we built", body: text.solution },
    { title: "How it turned out", body: text.results },
  ].filter((part) => part.body);

  const technical = [
    { title: "What we had to work around", body: project.constraints },
    { title: "How it is put together", body: project.architecture },
    { title: "Decisions that mattered", body: project.keyEngineeringDecisions },
    { title: "Security", body: project.security },
    { title: "Speed", body: project.performance },
  ].filter((part): part is { title: string; body: string } => Boolean(part.body));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: `${getSiteUrl()}/portfolio/${slug}`,
          creator: { "@type": "Organization", name: "NOBS AGENT" },
        }}
      />
      <PageHeader
        title={name}
        lead={
          <>
            {kind && <span className="block font-bold text-fg">{kind}</span>}
            {text.summary}
          </>
        }
        crumbs={[{ label: "Home", href: "/" }, { label: "Our work", href: "/portfolio" }, { label: name }]}
      >
        <div className="flex flex-wrap gap-3">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-action">
              <T>Open the site</T>
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          )}
          <WhatsAppLink
            className="btn btn-line"
            message="Hello NOBS AGENT, I saw {name} on your website and I want something like it."
            values={{ name }}
          >
            <T>Ask for one like this</T>
          </WhatsAppLink>
        </div>
      </PageHeader>

      <div className="wrap section">
        {screen ? (
          <div className={`relative ${screen.phone ? "pe-[6%] pb-[5%]" : ""}`}>
            <Image
              src={screen.src}
              width={screen.width}
              height={screen.height}
              alt=""
              preload
              sizes="(max-width: 1280px) 100vw, 76rem"
              className="h-auto w-full rounded-2xl border border-line"
            />
            {screen.phone && (
              <Image
                src={screen.phone.src}
                width={screen.phone.width}
                height={screen.phone.height}
                alt=""
                sizes="(max-width: 1280px) 22vw, 16rem"
                className="absolute end-0 bottom-0 h-auto w-[21%] rounded-[clamp(0.7rem,2.4vw,2rem)] border-[clamp(3px,0.7vw,9px)] border-brand"
              />
            )}
          </div>
        ) : (
          <ProjectPicture project={project} sizes="(max-width: 1280px) 100vw, 76rem" priority />
        )}

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[17rem_1fr] lg:gap-20">
          <dl className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {project.clientName !== "Confidential" && (
              <Fact label="Client">{project.clientName}</Fact>
            )}
            <Fact label="Industry">{project.industry}</Fact>
            {project.durationWeeks > 0 && (
              <Fact label="Time taken">
                {project.durationWeeks === 1 ? (
                  <T>1 week</T>
                ) : (
                  <T values={{ n: project.durationWeeks }}>{"{n} weeks"}</T>
                )}
              </Fact>
            )}
            {project.technologies.length > 0 && <Fact label="Built with">{project.technologies.join(", ")}</Fact>}
          </dl>

          <div className="space-y-12">
            {story.map((part) => (
              <section key={part.title}>
                <h2 className="text-2xl font-bold">
                  <T>{part.title}</T>
                </h2>
                <RichText text={part.body} className="mt-3 text-lg" />
              </section>
            ))}

            {said && (
              <blockquote dir="auto" className="border-s-4 border-action ps-6">
                <p className="max-w-[60ch] text-xl leading-relaxed font-semibold">“{text.quote}”</p>
                <footer className="mt-3 text-muted">
                  {personName(said.authorName)}, {personName(said.authorRole)}
                </footer>
              </blockquote>
            )}

            {technical.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">
                  <T>For technical readers</T>
                </h2>
                <div className="mt-4 border-t border-line">
                  {technical.map((part) => (
                    <details key={part.title} className="group border-b border-line">
                      <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                        <T>{part.title}</T>
                        <span aria-hidden="true" className="text-2xl leading-none font-normal group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <RichText text={part.body} className="pb-6 text-muted" />
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {project.gallery.length > 0 && <ProjectGallery images={project.gallery} title={name} />}
      </div>

      {sector && (
        <section className="on-lilac">
          <div className="wrap flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-16">
            <div>
              <h2 className="display-md">
                <T>{sector.name}</T>
              </h2>
              <p className="lead mt-3">
                <T>{sector.job}</T>
              </p>
            </div>
            <Link href={`/for/${sector.slug}`} className="btn btn-brand self-start lg:self-auto">
              <T>See what it does for you</T>
            </Link>
          </div>
        </section>
      )}

      {next.length > 0 && (
        <section className="wrap section">
          <h2 className="display-md">
            <T>More of our work</T>
          </h2>
          <ul className="mt-8 grid gap-10 md:grid-cols-2 lg:gap-14">
            {next.map((other) => (
              <li key={other.slug}>
                <Link href={`/portfolio/${other.slug}`} className="block hover:[&>span:last-child]:underline">
                  <ProjectPicture project={other} sizes="(max-width: 768px) 100vw, 36rem" />
                  <span className="mt-4 block text-xl font-bold decoration-2 underline-offset-4">
                    {projectName(other.title).name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted">
        <T>{label}</T>
      </dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
