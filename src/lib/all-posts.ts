import { getTestimonials } from "@/lib/data/clients";
import { companyPost, packagePosts, quotePosts, workPosts, type Post } from "@/lib/data/posts";
import { projectScreen } from "@/lib/data/project-screens";
import { getProjects } from "@/lib/data/projects";
import { readOr } from "@/lib/data/read";
import { todayInNigeria } from "@/lib/nigeria-time";
import { prisma } from "@/lib/prisma";

/**
 * A picture from our own address, because a browser can't turn a picture of
 * another site into a file. Pictures kept on this site are used as they are.
 */
export function ourAddress(picture: string, width = 1080) {
  return picture.startsWith("/") ? picture : `/_next/image?url=${encodeURIComponent(picture)}&w=${width}&q=80`;
}

/** What the admin changed on each post, by the post's id. */
export async function getPostChanges() {
  const rows = await readOr([], () => prisma.sharePost.findMany());
  return new Map(rows.map((row) => [row.id, row]));
}

/** Every post /admin/share offers, as we wrote it. */
export async function getOwnPosts(): Promise<Post[]> {
  const [projects, testimonials] = await Promise.all([getProjects(), getTestimonials()]);
  // A project under NDA is shown without its address or client: a post never has either.
  const shown = projects.flatMap((project) => {
    const picture = projectScreen(project)?.src ?? (project.coverImage && ourAddress(project.coverImage));
    return picture ? [{ ...project, picture }] : [];
  });
  return [companyPost, ...packagePosts, ...workPosts(shown), ...quotePosts(testimonials)];
}

/** Every post /admin/share offers, with what the admin changed. */
export async function getPosts(): Promise<Post[]> {
  const [posts, changes] = await Promise.all([getOwnPosts(), getPostChanges()]);
  return posts.map((post) => {
    const changed = changes.get(post.id);
    if (!changed) return post;
    return {
      ...post,
      hook: changed.headline || post.hook,
      text: changed.text || post.text,
      ...(changed.picture && {
        picture: ourAddress(changed.picture),
        wide: ourAddress(changed.picture, 1920),
        ownPicture: true,
      }),
    };
  });
}

/** The order /admin/share shows the posts in, and the order a swipe goes through them. */
export const SHARE_ORDER: Post["kind"][] = ["company", "work", "package", "quote"];

export function inShareOrder(posts: Post[]): Post[] {
  return SHARE_ORDER.flatMap((kind) => posts.filter((post) => post.kind === kind));
}

/** A different post every day, in the same order, so all of them get their turn. */
export function postOfTheDay(posts: Post[]): Post | undefined {
  const day = Math.floor(Date.parse(todayInNigeria()) / 86_400_000);
  // Steps of 7 mix packages, projects and testimonials instead of 19 packages in a row.
  const step = posts.length % 7 === 0 ? 5 : 7;
  return posts[(day * step) % posts.length];
}
