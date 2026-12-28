import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { OwnedTag } from "@/components/owned-tag";
import { ProjectLinks } from "@/components/project-links";
import { ProjectPicture } from "@/components/project-picture";
import { getProjects } from "@/lib/data/projects";
import { T } from "@/lib/i18n/language-context";
import { pageMeta, workPicture } from "@/lib/page-meta";
import { projectName } from "@/lib/project-name";

export const metadata = pageMeta({
  title: "Our work",
  description:
    "Websites, shops, portals and business systems that NOBS AGENT built or worked on, including collaborations.",
  path: "/portfolio",
  picture: workPicture,
});

export const revalidate = 3600;

export default async function PortfolioPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHeader
        title={<T>Projects we built or worked on</T>}
        lead={<T>Including collaborations. Some are under NDA and cannot be shared, so they are not here.</T>}
      />

      <div className="wrap section">
        {projects.length === 0 ? (
          <p className="lead">
            <T>We are getting the project pages ready.</T>{" "}
            <Link href="/contact" className="link">
              <T>Ask us to show you our work</T>
            </Link>
          </p>
        ) : (
          <ul className="grid gap-x-10 gap-y-14 md:grid-cols-2 lg:gap-x-14 lg:gap-y-20">
            {projects.map((project, i) => {
              const { name, kind } = projectName(project.title);
              return (
                <li key={project.slug}>
                  <div className="relative">
                    <Link href={`/portfolio/${project.slug}`} tabIndex={-1} aria-hidden="true">
                      <ProjectPicture project={project} sizes="(max-width: 768px) 100vw, 36rem" priority={i < 2} />
                    </Link>
                    {project.ownedByNobs && <OwnedTag />}
                  </div>
                  <div dir="auto" className="mt-5">
                    <h2 className="text-2xl leading-tight font-bold">{name}</h2>
                    {kind && <p className="mt-1 font-semibold">{kind}</p>}
                    <p className="mt-2 max-w-[60ch] text-muted">{project.summary}</p>
                  </div>
                  <ProjectLinks slug={project.slug} name={name} liveUrl={project.liveUrl} className="mt-2" />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
