"use client";

import { useState } from "react";
import Link from "next/link";
import { When } from "@/components/when";
import type { BlogPost } from "@/lib/data/blog";
import { useLanguage } from "@/lib/i18n/language-context";

export function BlogListing({ posts }: { posts: Omit<BlogPost, "content">[] }) {
  const { tx } = useLanguage();
  const [category, setCategory] = useState<string | null>(null);
  const categories = [...new Set(posts.map((p) => p.category))];
  const shown = category ? posts.filter((p) => p.category === category) : posts;

  return (
    <div className="wrap pt-9 pb-[clamp(3rem,2rem+4vw,6rem)]">
      {categories.length > 1 && (
        <div role="group" aria-label={tx("Subject")} className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={!category} onClick={() => setCategory(null)}>
            {tx("Everything")}
          </button>
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {tx(name)}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-6">
        {shown.map((post) => (
          <li key={post.slug} className="border-b border-line">
            <Link
              href={`/blog/${post.slug}`}
              className="grid gap-2 py-7 lg:grid-cols-[1fr_3fr] lg:gap-12 hover:[&_h2]:underline"
            >
              <p className="text-muted lg:pt-1">
                <time dateTime={post.publishedAt}><When at={post.publishedAt} as="long day" /></time>
              </p>
              <div dir="auto">
                <h2 className="max-w-[34ch] text-2xl leading-snug font-bold decoration-2 underline-offset-4">
                  {post.title}
                </h2>
                <p className="mt-2 max-w-[68ch] text-muted">{post.excerpt}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
