import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { When } from "@/components/when";
import { getAllBlogSlugs, getBlogPostBySlug, getBlogPosts } from "@/lib/data/blog";
import { getSiteUrl } from "@/lib/env";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";
import { getServerLanguage, translateFields, translateList } from "@/lib/translate-content";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  const meta = pageMeta({ title: post.title, description: post.excerpt, path: `/blog/${slug}`, picture: null });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: post.publishedAt } };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const [language, posts] = await Promise.all([getServerLanguage(), getBlogPosts()]);
  const { title, excerpt } = await translateFields({ title: post.title, excerpt: post.excerpt }, language);
  const content = await translateList(post.content, language);
  const others = posts.filter((p) => p.slug !== slug);
  const more = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          url: `${getSiteUrl()}/blog/${slug}`,
          author: { "@type": "Organization", name: "NOBS AGENT" },
          publisher: { "@type": "Organization", name: "NOBS AGENT" },
        }}
      />
      <article>
        <PageHeader
          title={title}
          lead={excerpt}
          crumbs={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: title }]}
        >
          <p className="text-muted">
            <time dateTime={post.publishedAt}><When at={post.publishedAt} as="long day" /></time>
          </p>
        </PageHeader>
        <div className="wrap section">
          <div className="max-w-[66ch] space-y-6 text-xl leading-relaxed">
            {content.map((paragraph, i) => (
              <p key={i} dir="auto">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="bg-tint">
          <div className="wrap section">
            <h2 className="display-md">
              <T>Read next</T>
            </h2>
            <ul className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-3">
              {more.map((p) => (
                <li key={p.slug} dir="auto" className="border-t-2 border-fg pt-4">
                  <Link href={`/blog/${p.slug}`} className="text-xl leading-snug font-bold hover:underline">
                    {p.title}
                  </Link>
                  <p className="mt-2 text-muted">{p.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
