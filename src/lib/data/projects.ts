// The projects shown on the site, from the database (added in
// /admin/portfolio). There are no sample projects: only real work is shown.

import type { Prisma } from "@prisma/client";
import { readOr } from "@/lib/data/read";
import { prisma } from "@/lib/prisma";

/**
 * The order projects are shown in everywhere. The place is chosen in the admin;
 * one that was never placed has 0, so a new project starts at the top.
 */
export const SHOWN_ORDER: Prisma.ProjectOrderByWithRelationInput[] = [{ order: "asc" }, { createdAt: "desc" }];

export type Project = {
  slug: string;
  title: string;
  summary: string;
  industry: string;
  technologies: string[];
  durationWeeks: number;
  coverImage: string;
  gallery: string[];
  problem: string;
  solution: string;
  results: string;
  constraints?: string;
  architecture?: string;
  keyEngineeringDecisions?: string;
  security?: string;
  performance?: string;
  clientName: string;
  liveUrl?: string;
  featured: boolean;
  /** NOBS AGENT's own product, shown with the "Owned by NOBS AGENT" tag. */
  ownedByNobs: boolean;
};

async function readProjects(): Promise<Project[]> {
  const rows = await prisma.project.findMany({
    where: { hidden: false },
    orderBy: SHOWN_ORDER,
    include: { client: true },
  });
  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    industry: r.industry,
    technologies: r.technologies,
    durationWeeks: r.durationWeeks ?? 0,
    coverImage: r.coverImage,
    gallery: r.gallery,
    problem: r.problem,
    solution: r.solution,
    results: r.results,
    constraints: r.constraints ?? undefined,
    architecture: r.architecture ?? undefined,
    keyEngineeringDecisions: r.keyEngineeringDecisions ?? undefined,
    security: r.security ?? undefined,
    performance: r.performance ?? undefined,
    // Left out here, not by each page: the client and the address of a project
    // under NDA are saved for the admin, and no public page should ever see them.
    clientName: (!r.nda && r.client?.name) || "Confidential",
    liveUrl: r.nda ? undefined : (r.liveUrl ?? undefined),
    featured: r.featured,
    ownedByNobs: r.ownedByNobs,
  }));
}

export async function getProjects({ featuredOnly = false }: { featuredOnly?: boolean } = {}) {
  const projects = await readOr([], readProjects);
  return featuredOnly ? projects.filter((p) => p.featured) : projects;
}

export async function getProjectBySlug(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

export async function getAllProjectSlugs() {
  return (await getProjects()).map((p) => p.slug);
}
