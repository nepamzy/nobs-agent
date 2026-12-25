import type { ProjectStatus } from "@prisma/client";
import { siteBase } from "@/lib/email-layout";
import { letter } from "@/lib/letter";
import { PROJECT_STEPS, projectStep } from "@/lib/portal-words";

/** What the client is told when we change where their project stands. */
export function projectNews(project: { id: string; title: string; status: ProjectStatus; percent: number; finished: string[] }) {
  const delivered = project.status === "DELIVERED";
  const stage = PROJECT_STEPS[projectStep(project.status)].label;
  const link = `/dashboard/projects/${project.id}`;

  const title = delivered ? "Your project is delivered" : `News about ${project.title}`;
  const line = delivered
    ? `${project.title} is finished and yours.`
    : {
        SUBMITTED: `We have everything about ${project.title} and plan it now.`,
        IN_REVIEW: `We are going through ${project.title} in detail.`,
        IN_PROGRESS: `We are building ${project.title}.`,
        REVISION: `We are working on the changes you asked for on ${project.title}.`,
      }[project.status as Exclude<ProjectStatus, "DELIVERED">];
  const done = !delivered && project.percent > 0 ? ` About ${project.percent}% of the work is done.` : "";

  return {
    link,
    title,
    line: line + done,
    email: (name: string) =>
      letter({
        subject: title,
        title,
        name,
        parts: [
          line,
          {
            facts: [
              ["Where it stands", stage],
              ...(project.percent > 0 || delivered ? ([["Done so far", `${delivered ? 100 : project.percent}%`]] as [string, string][]) : []),
              ...(project.finished.length > 0 ? ([["Ready now", project.finished.join(", ")]] as [string, string][]) : []),
            ],
          },
          delivered
            ? "The files and messages stay in your account. If something needs fixing, write to us there. And if you have a minute, tell us how it was to work with us."
            : "You can follow it, send us files and ask questions in your account.",
          { button: "Open your project", href: `${siteBase()}${link}` },
        ],
        footerNote: "You are getting this because we are building this project for you.",
      }),
  };
}
