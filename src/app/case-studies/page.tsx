import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { bestFirst } from "@/lib/data/project-screens";
import { getProjects } from "@/lib/data/projects";
import { excerpt } from "@/lib/excerpt";
import { T } from "@/lib/i18n/language-context";
import { pageMeta, workPicture } from "@/lib/page-meta";
import { projectName } from "@/lib/project-name";

export const metadata = pageMeta({
  title: "Case studies",
  description: "The problem each client came with, what NOBS AGENT built, and how it turned out.",
  path: "/case-studies",
  picture: workPicture,
});

export const revalidate = 3600;

export default async function CaseStudiesPage() {
  const projects = bestFirst(await getProjects());

  return (
    <>
      <PageHeader
        title={<T>What they came with, and what we built</T>}
        lead={<T>The short version of each project. Some are under NDA and cannot be shared.</T>}
      />
      <div className="wrap pb-[clamp(3rem,2rem+4vw,6rem)]">
        {projects.map((project) => {
          const { name, kind } = projectName(project.title);
          const parts = [
            { title: "The problem", body: excerpt(project.problem, 190) },
            { title: "What we built", body: excerpt(project.solution, 190) },
            { title: "How it turned out", body: excerpt(project.results, 100) },
          ].filter((part) => part.body);
          return (
            <article key={project.slug} className="grid gap-6 border-b border-line py-10 lg:grid-cols-[1fr_3fr] lg:gap-12 lg:py-12">
              <div>
                <h2 dir="auto" className="text-2xl leading-tight font-bold">
                  {name}
                </h2>
                {kind && (
                  <p dir="auto" className="mt-1 text-muted">
                    {kind}
                  </p>
                )}
                <Link href={`/portfolio/${project.slug}`} className="link mt-3 inline-flex min-h-11 items-center">
                  <T>Read it in full</T>
                  <span className="sr-only">: {name}</span>
                </Link>
              </div>
              <dl className="grid gap-6 md:grid-cols-3 md:gap-8">
                {parts.map((part) => (
                  <div key={part.title}>
                    <dt className="font-bold">
                      <T>{part.title}</T>
                    </dt>
                    <dd dir="auto" className="mt-1.5 text-muted">
                      {part.body}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
        {projects.length === 0 && (
          <p className="lead pt-12">
            <T>We are getting the project pages ready.</T>{" "}
            <Link href="/contact" className="link">
              <T>Ask us to show you our work</T>
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
