import { getTestimonials } from "@/lib/data/clients";
import { packagePosts, quotePosts, workPosts, type Post } from "@/lib/data/posts";
import { bestFirst, projectScreen } from "@/lib/data/project-screens";
import { getProjects } from "@/lib/data/projects";
import { todayInNigeria } from "@/lib/nigeria-time";

/** Every post /admin/share offers. Projects under NDA are left out by getProjects. */
export async function getPosts(): Promise<Post[]> {
  const [projects, testimonials] = await Promise.all([getProjects(), getTestimonials()]);
  const shown = bestFirst(projects).flatMap((project) => {
    // From our own address, because a browser can't turn a picture of another
    // site into a file.
    const picture =
      projectScreen(project)?.src ??
      (project.coverImage && `/_next/image?url=${encodeURIComponent(project.coverImage)}&w=1080&q=75`);
    return picture ? [{ ...project, picture }] : [];
  });
  return [...packagePosts, ...workPosts(shown), ...quotePosts(testimonials)];
}

/** A different post every day, in the same order, so all of them get their turn. */
export function postOfTheDay(posts: Post[]): Post | undefined {
  const day = Math.floor(Date.parse(todayInNigeria()) / 86_400_000);
  // Steps of 7 mix packages, projects and testimonials instead of 19 packages in a row.
  const step = posts.length % 7 === 0 ? 5 : 7;
  return posts[(day * step) % posts.length];
}
