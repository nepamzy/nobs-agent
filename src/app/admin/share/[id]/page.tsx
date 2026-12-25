import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostMaker } from "@/components/admin/post-maker";
import { getPosts } from "@/lib/all-posts";
import { contactDetails } from "@/lib/contact-details";
import { getSiteUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Posts to share" };

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id);
  const post = (await getPosts()).find((p) => p.id === id);
  if (!post) notFound();

  return (
    <div>
      <Link href="/admin/share" className="link inline-flex min-h-11 items-center gap-1.5">
        <ArrowLeft size={18} aria-hidden="true" />
        All posts
      </Link>
      <h1 className="display-md mt-2 mb-7">{post.name}</h1>
      <PostMaker post={post} siteUrl={getSiteUrl()} phone={contactDetails().phone} />
    </div>
  );
}
