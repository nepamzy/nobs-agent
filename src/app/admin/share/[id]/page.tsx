import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FlyerForm } from "@/components/admin/flyer-form";
import { PostMaker } from "@/components/admin/post-maker";
import { getOwnPosts, getPostChanges, getPosts, inShareOrder } from "@/lib/all-posts";
import { contactDetails } from "@/lib/contact-details";
import { getSiteUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Posts to share" };

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id);
  const [posts, own, changes] = await Promise.all([getPosts(), getOwnPosts(), getPostChanges()]);
  const post = posts.find((p) => p.id === id);
  const ours = own.find((p) => p.id === id);
  if (!post || !ours) notFound();
  const changed = changes.get(id);
  // The flyers before and after this one, for a swipe.
  const order = inShareOrder(posts);
  const at = order.findIndex((p) => p.id === id);
  const next = order[(at + 1) % order.length]?.id;
  const previous = order[(at - 1 + order.length) % order.length]?.id;
  // A new key after each save, so the boxes and the picture start from what was saved.
  const saved = `${id}-${changed?.updatedAt.toISOString() ?? "own"}`;

  return (
    <div className="grid gap-10">
      <div>
        <Link href="/admin/share" className="link inline-flex min-h-11 items-center gap-1.5">
          <ArrowLeft size={18} aria-hidden="true" />
          All posts
        </Link>
        <h1 className="display-md mt-2 mb-7">{post.name}</h1>
        <PostMaker
          key={saved}
          post={post}
          siteUrl={getSiteUrl()}
          phone={contactDetails().phone}
          next={next}
          previous={previous}
        />
      </div>
      <FlyerForm key={saved} post={post} changed={changed} own={ours} />
    </div>
  );
}
