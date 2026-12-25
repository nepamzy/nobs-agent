import { HowItGoes } from "@/components/how-it-goes";
import { Planner } from "@/components/planner/planner";
import { packageGroups } from "@/lib/data/packages";
import { getProjects } from "@/lib/data/projects";
import { sectors } from "@/lib/data/sectors";
import { pageMeta } from "@/lib/page-meta";
import { projectName } from "@/lib/project-name";

export const revalidate = 3600;

export const metadata = pageMeta({
  title: "Plan your website or system",
  description:
    "Answer four questions about your business and see which package fits, how long it takes and what we have already built like it. No account needed.",
  path: "/start",
});

export default async function StartPage() {
  const projects = await getProjects();
  return (
    <Planner
      after={<HowItGoes />}
      data={{
        sectors: sectors.map(({ slug, run, service, timeline, tasks, assistant, projects }) => ({
          slug,
          run,
          service,
          timeline,
          tasks,
          assistant,
          projects,
        })),
        packages: packageGroups.flatMap((group) =>
          group.packages.map(({ name, slug, line, system, sector }) => ({
            name,
            slug,
            line,
            timeline: group.timeline,
            points: sector ? [] : system,
            sector,
          })),
        ),
        projects: projects.map(({ slug, title, industry, coverImage }) => ({
          slug,
          name: projectName(title).name,
          industry,
          coverImage,
        })),
      }}
    />
  );
}
