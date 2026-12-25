import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/lib/data/blog";
import { sharePicture, shareSize } from "@/lib/share-picture";

export const alt = "The title of this article, from the NOBS AGENT blog";
export const size = shareSize;
export const contentType = "image/png";

export default async function BlogPicture({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getBlogPostBySlug((await params).slug);
  if (!post) notFound();
  return sharePicture(post.title, "From our blog");
}
