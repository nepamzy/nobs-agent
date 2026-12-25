import type { Sector, Task } from "@/lib/data/sectors";

// What the planner asks, and how the answers become a plan. All words are
// English here and translated where they are shown.

export type PlannerSector = Pick<
  Sector,
  "slug" | "run" | "service" | "timeline" | "tasks" | "assistant" | "projects"
>;

export type PlannerPackage = {
  name: string;
  slug: string;
  line: string;
  timeline: string;
  /** What is in it, for packages that aren't made for one kind of business. */
  points: string[];
  sector?: string;
};

export type PlannerProject = { slug: string; name: string; industry: string; coverImage?: string };

export type PlannerData = {
  sectors: PlannerSector[];
  packages: PlannerPackage[];
  projects: PlannerProject[];
};

export type Answers = {
  /** A sector's slug, or OTHER. */
  sector: string | null;
  /** What they run in their own words. */
  business: string;
  needs: string[];
  /** Something they want that isn't in the list. */
  extra: string;
  timing: string | null;
  name: string;
  phone: string;
};

export const OTHER = "other";

export const NO_ANSWERS: Answers = {
  sector: null,
  business: "",
  needs: [],
  extra: "",
  timing: null,
  name: "",
  phone: "",
};

export const timings = ["As soon as possible", "In the next two months", "No rush, I am still planning"];

export const ASSISTANT: Task = {
  title: "Answer people by itself",
  text: "An assistant that replies from your own information, day and night, and calls you when it isn’t sure.",
};

/** For a business that isn't in the list. From the smallest package to the biggest. */
const otherTasks: Task[] = [
  {
    title: "Explain what we do",
    text: "Clear pages, your place on Google Maps, and an easy way to reach you.",
    service: "Business Websites",
  },
  {
    title: "Take bookings",
    text: "People pick a time that is free, and pay a deposit if you want one.",
    service: "Business Websites",
  },
  {
    title: "Sell or take orders online",
    text: "People choose, pay and get a receipt. You see every order.",
    service: "eCommerce",
  },
  {
    title: "Keep records in one place",
    text: "Customers, staff, stock or payments, instead of books and Excel.",
    service: "Custom Web Applications",
  },
  {
    title: "Let staff and customers sign in",
    text: "Everyone sees their own side and nothing else.",
    service: "Custom Web Applications",
  },
];

/** What the second question offers. */
export function tasksFor(sector: PlannerSector | undefined, chosen: PlannerPackage | undefined): Task[] {
  if (chosen) return chosen.points.map((title) => ({ title, text: "" }));
  return [...(sector?.tasks ?? otherTasks), ASSISTANT];
}

export type Plan = {
  package: PlannerPackage;
  tasks: Task[];
  /** What the assistant takes care of, when they asked for one. */
  assistant: string[];
  project?: PlannerProject;
};

export function makePlan(data: PlannerData, answers: Answers, chosen: PlannerPackage | undefined): Plan {
  const sector = data.sectors.find((s) => s.slug === answers.sector);
  const tasks = tasksFor(sector, chosen).filter((task) => answers.needs.includes(task.title));

  // A task can ask for a package of its own. The biggest one wins, because it
  // can also do what the smaller ones do.
  const asked = tasks.flatMap((task) => task.service ?? []);
  const name = chosen?.name ?? asked.at(-1) ?? sector?.service ?? "Business Websites";
  const fits = data.packages.find((p) => p.name === name)!;

  return {
    package: !chosen && sector?.service === name ? { ...fits, timeline: sector.timeline } : fits,
    tasks: tasks.filter((task) => task !== ASSISTANT),
    assistant: tasks.includes(ASSISTANT) ? (sector?.assistant ?? [ASSISTANT.text]) : [],
    project: sector?.projects.flatMap((slug) => data.projects.find((p) => p.slug === slug) ?? [])[0],
  };
}
