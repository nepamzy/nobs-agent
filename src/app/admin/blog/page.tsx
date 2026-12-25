import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { fallbackPosts } from "@/lib/data/blog";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { importFallbackPosts, togglePublished } from "./actions";

export const metadata: Metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, published: true, publishedAt: true },
  });

  return (
    <div className="grid max-w-3xl gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-md">Blog</h1>
        <Link href="/admin/blog/new" className="btn btn-action btn-sm">
          <Plus size={18} aria-hidden="true" />
          Write a post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="glass rounded-2xl p-5 text-muted sm:p-6">
          <p>
            You have no posts of your own yet. The blog shows {fallbackPosts.length} articles that came with the website.
            Once you publish your first post they are in this list too, and you can edit or delete each one.
          </p>
          <form action={importFallbackPosts} className="mt-3">
            <ConfirmSubmit
              message={`Copy the ${fallbackPosts.length} articles into your posts? They stay public, and you can then edit or delete each one.`}
              className="btn btn-line btn-sm"
            >
              Copy the {fallbackPosts.length} articles so I can edit them
            </ConfirmSubmit>
          </form>
        </div>
      ) : (
        <ul className="glass divide-y divide-line rounded-2xl">
          {posts.map((post) => (
            <li key={post.id} className="flex items-center gap-4 pe-4 sm:pe-6">
              <Link href={`/admin/blog/${post.id}/edit`} className="group flex min-w-0 flex-1 items-center gap-4 py-4 ps-5 sm:ps-6">
                <span className="min-w-0 flex-1">
                  <span className="block font-bold group-hover:underline">{post.title}</span>
                  <span className="block text-muted">
                    {post.published
                      ? `On the website${post.publishedAt ? ` since ${shortDate(post.publishedAt)}` : ""}`
                      : "Draft, only you see it"}
                  </span>
                </span>
                <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
              {!post.published && (
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={post.id} />
                  <input type="hidden" name="published" value="false" />
                  <button type="submit" className="btn btn-line btn-sm">
                    Publish
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
