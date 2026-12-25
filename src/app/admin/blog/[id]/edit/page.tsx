import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { deletePost } from "@/app/admin/blog/actions";
import { BlogPostForm } from "@/components/admin/blog-post-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit the post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/blog" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All posts
        </Link>
        <h1 className="display-md">{post.title}</h1>
        <p className="text-muted">
          {post.published ? (
            <Link href={`/blog/${post.slug}`} className="link">
              See it on the website
            </Link>
          ) : (
            "A draft. Only you see it."
          )}
        </p>
      </div>
      <BlogPostForm post={post} />
      <details className="px-1">
        <summary className="link w-fit cursor-pointer py-2">Delete this post</summary>
        <form action={deletePost} className="mt-3">
          <input type="hidden" name="id" value={id} />
          <ConfirmSubmit message={`Delete "${post.title}"? This cannot be undone.`} className="btn btn-line btn-sm text-bad">
            Delete the post
          </ConfirmSubmit>
        </form>
      </details>
    </div>
  );
}
