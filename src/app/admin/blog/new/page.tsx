import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogPostForm } from "@/components/admin/blog-post-form";

export const metadata: Metadata = { title: "Write a post" };

export default function NewPostPage() {
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/blog" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All posts
        </Link>
        <h1 className="display-md">Write a post</h1>
      </div>
      <BlogPostForm />
    </div>
  );
}
