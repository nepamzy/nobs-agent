import Image from "next/image";
import Link from "next/link";
import { OwnedTag } from "@/components/owned-tag";
import { ProjectCover } from "@/components/project-cover";
import { ProjectLinks } from "@/components/project-links";
import { ProjectPicture } from "@/components/project-picture";
import { T } from "@/lib/i18n/language-context";
import type { TestimonialRecord } from "@/lib/data/clients";
import { projectScreen } from "@/lib/data/project-screens";
import type { Project } from "@/lib/data/projects";
import { projectName } from "@/lib/project-name";
import { personName, quoteAbout, testimonialFor } from "@/lib/quotes";

/** The client whose words sit beside the first project, so they aren't repeated below. */
export function leadTestimonial(projects: Project[], testimonials: TestimonialRecord[]) {
  const [lead] = projects;
  return lead && testimonialFor(lead.title, testimonials);
}

export function HomeWork({ projects, testimonials }: { projects: Project[]; testimonials: TestimonialRecord[] }) {
  if (projects.length === 0) return null;
  const [lead, second, third, ...rest] = projects;
  const others = [second, third].filter(Boolean);
  const said = leadTestimonial(projects, testimonials);

  return (
    <section className="wrap section">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="max-w-2xl">
          <h2 className="display-lg">
            <T>Don’t take our word for it</T>
          </h2>
          <p className="lead mt-4">
            <T>
              These are projects NOBS AGENT built or worked on, including collaborations. Open them and look around.
              Some of our work is under NDA, so it isn’t shown.
            </T>
          </p>
        </div>
        <Link href="/portfolio" className="btn btn-line self-start lg:self-auto">
          <T>See all our work</T>
        </Link>
      </div>

      <LeadProject project={lead} said={said} />

      {others.length > 0 && (
        <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:mt-20 lg:gap-x-12">
          {others.map((project) => {
            const { name } = projectName(project.title);
            return (
              <article key={project.slug}>
                <div className="relative">
                  <Link href={`/portfolio/${project.slug}`} tabIndex={-1} aria-hidden="true">
                    <ProjectPicture project={project} sizes="(max-width: 768px) 100vw, 36rem" />
                  </Link>
                  {project.ownedByNobs && <OwnedTag />}
                </div>
                <h3 dir="auto" className="mt-5 text-xl font-bold">
                  {name}
                </h3>
                <p dir="auto" className="mt-1.5 max-w-[60ch] text-muted">
                  {project.summary}
                </p>
                <ProjectLinks slug={project.slug} name={name} liveUrl={project.liveUrl} className="mt-2" />
              </article>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <ul className="mt-14 grid gap-x-12 border-t border-line md:grid-cols-2 lg:mt-20">
          {rest.map((project, i) => {
            const { name } = projectName(project.title);
            return (
              <li
                key={project.slug}
                className={`gap-4 border-b border-line py-5 sm:gap-5 sm:py-6 md:flex ${i < 3 ? "flex" : "hidden"}`}
              >
                <ProjectCover
                  slug={project.slug}
                  industry={project.industry}
                  coverImage={project.coverImage}
                  className="h-20 w-20 shrink-0 rounded-xl sm:h-28 sm:w-32"
                  sizes="8rem"
                />
                <div className="min-w-0">
                  {project.ownedByNobs && (
                    <p className="mb-1.5">
                      <OwnedTag inline />
                    </p>
                  )}
                  <h3 dir="auto" className="text-lg leading-snug font-bold">
                    {name}
                  </h3>
                  <p dir="auto" className="mt-1 line-clamp-2 text-muted sm:line-clamp-3">
                    {project.summary}
                  </p>
                  <ProjectLinks slug={project.slug} name={name} liveUrl={project.liveUrl} className="mt-1" />
                </div>
              </li>
            );
          })}
          {rest.length % 2 === 1 && (
            <li className="flex items-center border-b border-line py-6">
              <p className="text-lg">
                <span className="font-bold">
                  <T>Yours could be next.</T>
                </span>{" "}
                <Link href="/start" className="link">
                  <T>Plan it in four questions</T>
                </Link>
              </p>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function LeadProject({ project, said }: { project: Project; said?: TestimonialRecord }) {
  const screen = projectScreen(project);
  const { name, kind } = projectName(project.title);

  return (
    <article className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[1.55fr_1fr] lg:items-center lg:gap-14">
      <Link
        href={`/portfolio/${project.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block ${screen?.phone ? "pe-[8%] pb-[7%]" : ""}`}
      >
        {screen ? (
          <Image
            src={screen.src}
            width={screen.width}
            height={screen.height}
            alt=""
            sizes="(max-width: 1024px) 100vw, 46rem"
            className="h-auto w-full rounded-2xl border border-line"
          />
        ) : (
          <ProjectPicture project={project} sizes="(max-width: 1024px) 100vw, 46rem" />
        )}
        {project.ownedByNobs && <OwnedTag className={screen?.phone ? "end-[calc(8%+0.75rem)] sm:end-[calc(8%+1rem)]" : ""} />}
        {screen?.phone && (
          <Image
            src={screen.phone.src}
            width={screen.phone.width}
            height={screen.phone.height}
            alt=""
            sizes="(max-width: 1024px) 24vw, 11rem"
            className="absolute end-0 bottom-0 h-auto w-[23%] rounded-[clamp(0.7rem,2vw,1.4rem)] border-[clamp(3px,0.6vw,6px)] border-brand shadow-[0_16px_36px_-14px_rgb(7_36_25/0.6)]"
          />
        )}
      </Link>

      <div>
        <div dir="auto">
          <h3 className="display-md">{name}</h3>
          {kind && <p className="mt-1 text-lg font-semibold">{kind}</p>}
          <p className="mt-4 text-lg text-muted">{project.summary}</p>
        </div>
        {said && (
          <blockquote dir="auto" className="mt-6 border-s-4 border-action ps-5">
            <p className="text-lg font-semibold">{quoteAbout(said.quote, screen?.quote ?? "")}</p>
            <footer className="mt-2 text-muted">
              {personName(said.authorName)}, {personName(said.authorRole)}
            </footer>
          </blockquote>
        )}
        <ProjectLinks slug={project.slug} name={name} liveUrl={project.liveUrl} className="mt-5" />
      </div>
    </article>
  );
}
