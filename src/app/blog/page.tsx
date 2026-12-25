import { BlogListing } from "@/components/blog-listing";
import { PageHeader } from "@/components/page-header";
import { getBlogPosts } from "@/lib/data/blog";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Blog",
  description:
    "Plain advice on school portals, booking systems, online payments and websites that bring in customers, from the people who build them.",
  path: "/blog",
});

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return (
    <>
      <PageHeader
        title={<T>Notes from the build</T>}
        lead={<T>What we have learned building portals, shops and booking systems, written for the people who pay for them.</T>}
      />
      <BlogListing
        posts={posts.map(({ slug, title, excerpt, category, postType, publishedAt }) => ({
          slug,
          title,
          excerpt,
          category,
          postType,
          publishedAt,
        }))}
      />
    </>
  );
}
