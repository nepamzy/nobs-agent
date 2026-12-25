"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import type { Saved } from "@/app/admin/bookings/actions";
import { fallbackPosts } from "@/lib/data/blog";
import { prisma } from "@/lib/prisma";
import { refreshSite } from "@/lib/refresh-site";
import { uniqueSlug } from "@/lib/unique-slug";

async function isStaff() {
  const session = await auth();
  return session?.user.role === "ADMIN" || session?.user.role === "STAFF";
}

async function requireStaff() {
  if (!(await isStaff())) throw new Error("Not authorized.");
}

const orNothing = (max: number, problem: string) =>
  z
    .string()
    .trim()
    .max(max, problem)
    .transform((value) => value || null);

const postSchema = z.object({
  title: z.string().trim().min(2, "Give the post a title.").max(200, "The title is too long."),
  excerpt: z
    .string()
    .trim()
    .min(2, "Say in a sentence what the post is about.")
    .max(300, "Keep the short text under 300 letters."),
  content: z.string().trim().min(10, "Write the post first."),
  category: orNothing(100, "The topic is too long."),
  postType: z.enum(["ARTICLE", "BUILD_LOG"]).default("ARTICLE"),
  coverImage: orNothing(500, "The address of the picture is too long."),
  metaTitle: orNothing(200, "The title for Google is too long."),
  metaDescription: orNothing(300, "Keep the text for Google under 300 letters."),
});

export async function savePost(data: FormData): Promise<Saved> {
  if (!(await isStaff())) return { ok: false, error: "Sign in again as an admin, then save once more." };
  const parsed = postSchema.safeParse(Object.fromEntries(data.entries()));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const id = String(data.get("id") ?? "");
  const published = data.get("published") === "on";
  const before = id ? await prisma.blogPost.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  if (id && !before) return { ok: false, error: "This post was deleted." };

  if (published) await keepFallbackPosts();
  // The date is the day it first went on the website, not the last save.
  const post = { ...parsed.data, published, publishedAt: published ? (before?.publishedAt ?? new Date()) : (before?.publishedAt ?? null) };
  if (id) {
    await prisma.blogPost.update({ where: { id }, data: post });
    refreshSite();
    return { ok: true };
  }
  const slug = await uniqueSlug(post.title, (slug) => prisma.blogPost.findUnique({ where: { slug }, select: { id: true } }));
  await prisma.blogPost.create({ data: { ...post, slug } });
  refreshSite();
  redirect("/admin/blog");
}

export async function deletePost(data: FormData) {
  await requireStaff();
  await prisma.blogPost.delete({ where: { id: String(data.get("id")) } });
  refreshSite();
  redirect("/admin/blog");
}

/**
 * While no post of our own is public, the blog shows the articles from
 * src/lib/data/blog.ts. This copies them into the database, where each one can
 * be edited or deleted. A copy that already exists is left as it is.
 */
async function copyFallbackPosts() {
  await prisma.blogPost.createMany({
    data: fallbackPosts.map((post) => ({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content.join("\n\n"),
      category: post.category,
      postType: post.postType === "build_log" ? "BUILD_LOG" : "ARTICLE",
      published: true,
      publishedAt: new Date(post.publishedAt),
    })),
    skipDuplicates: true,
  });
}

/** The first post of our own joins those articles. Links to them keep working. */
async function keepFallbackPosts() {
  if ((await prisma.blogPost.count({ where: { published: true } })) === 0) await copyFallbackPosts();
}

export async function importFallbackPosts() {
  await requireStaff();
  await copyFallbackPosts();
  refreshSite();
}

export async function togglePublished(data: FormData) {
  await requireStaff();
  const id = String(data.get("id"));
  const published = data.get("published") !== "true";
  if (published) await keepFallbackPosts();
  const before = await prisma.blogPost.findUnique({ where: { id }, select: { publishedAt: true } });
  await prisma.blogPost.update({
    where: { id },
    data: { published, publishedAt: before?.publishedAt ?? (published ? new Date() : null) },
  });
  refreshSite();
}
