import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { ProjectPicture } from "@/components/project-picture";
import { portfolioOrder } from "@/lib/data/project-screens";
import { PROJECT_STEPS, projectStep } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Portfolio" };

export default async function AdminPortfolioPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { clientUser: { select: { name: true } } },
  });

  const running = projects.filter((project) => project.clientUser && project.status !== "DELIVERED");
  const rest = projects.filter((project) => !running.includes(project));
  const groups = [
    { title: "Being built for clients", rows: running },
    { title: "On the website", rows: portfolioOrder(rest.filter((project) => !project.hidden)) },
    { title: "Not on the website", rows: rest.filter((project) => project.hidden) },
  ].filter((group) => group.rows.length > 0);

  const about = (project: (typeof projects)[number]) => {
    const { clientUser, status, hidden, featured, nda } = project;
    return [
      clientUser && `For ${clientUser.name}: ${PROJECT_STEPS[projectStep(status)].label.toLowerCase()}`,
      running.includes(project) && !hidden && "also on the website",
      featured && "Shown first",
      nda && "Address kept private",
    ]
      .filter(Boolean)
      .join(", ");
  };

  return (
    <div className="grid max-w-3xl gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-md">Portfolio</h1>
        <Link href="/admin/portfolio/new" className="btn btn-action btn-sm">
          <Plus size={18} aria-hidden="true" />
          Add a project
        </Link>
      </div>

      {groups.length === 0 && (
        <p className="glass rounded-2xl p-6 text-muted">No projects yet. Add one, and it shows on the website.</p>
      )}

      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 text-xl font-bold">{group.title}</h2>
          <ul className="glass divide-y divide-line rounded-2xl">
            {group.rows.map((project) => (
              <li key={project.id}>
                <Link href={`/admin/portfolio/${project.id}/edit`} className="group flex items-center gap-4 p-4 sm:px-6">
                  <span className="block w-20 shrink-0 sm:w-28">
                    <ProjectPicture project={project} sizes="112px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:underline">{project.title}</span>
                    <span className="block text-muted">{about(project) || project.industry}</span>
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
