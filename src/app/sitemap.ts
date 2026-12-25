import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/data/blog";
import { readOr } from "@/lib/data/read";
import { getSiteUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { siteMap } from "@/lib/site-map";

// Projects and jobs are saved in the admin, which refreshes this file too.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts, jobs] = await Promise.all([
    readOr([], () => prisma.project.findMany({ where: { hidden: false }, select: { slug: true, updatedAt: true } })),
    getBlogPosts(),
    readOr([], () => prisma.job.findMany({ where: { active: true }, select: { id: true } })),
  ]);

  // Everything anyone may open, except the account pages.
  const pages = siteMap.filter((page) => page.access === "public" && page.section !== "Account");

  const site = getSiteUrl();
  return [
    ...pages.map(({ href }) => ({ url: href === "/" ? site : `${site}${href}` })),
    ...projects.map(({ slug, updatedAt }) => ({ url: `${site}/portfolio/${slug}`, lastModified: updatedAt })),
    ...posts.map(({ slug, publishedAt }) => ({ url: `${site}/blog/${slug}`, lastModified: publishedAt })),
    ...jobs.map(({ id }) => ({ url: `${site}/careers/${id}` })),
  ];
}
