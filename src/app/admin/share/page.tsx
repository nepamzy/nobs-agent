import type { Metadata } from "next";
import Link from "next/link";
import { getPosts, postOfTheDay } from "@/lib/all-posts";
import type { Post } from "@/lib/data/posts";

export const metadata: Metadata = { title: "Posts to share" };

const groups: { kind: Post["kind"]; title: string }[] = [
  { kind: "company", title: "NOBS AGENT" },
  { kind: "work", title: "Our work" },
  { kind: "package", title: "Packages" },
  { kind: "quote", title: "What clients say" },
];

export default async function SharePage() {
  const posts = await getPosts();
  const today = postOfTheDay(posts);

  return (
    <div className="grid gap-10">
      <header>
        <h1 className="display-md">Posts to share</h1>
        <p className="mt-2 max-w-[65ch] text-muted">
          Pick one, check the text, and send it to WhatsApp Status, Instagram or Facebook. The link in it counts who came
          from where. Every project has its own flyer. Open one to change its words, or to put in a flyer of your own.
        </p>
      </header>

      {today && (
        <section className="on-brand rounded-3xl p-5 sm:p-7">
          <div className="grid gap-6 sm:grid-cols-[15rem_1fr] sm:items-center">
            {today.picture ? (
              // eslint-disable-next-line @next/next/no-img-element -- a small file of our own
              <img src={today.picture} alt="" className="w-full rounded-xl" />
            ) : (
              <p className="font-hand on-book rounded-xl p-5 text-2xl">{today.name}</p>
            )}
            <div>
              <h2 className="text-lg font-bold">Today’s post</h2>
              <p className="mt-1 text-2xl leading-snug font-bold">{today.hook}</p>
              <Link href={`/admin/share/${today.id}`} className="btn btn-action mt-5">
                Get it ready
              </Link>
            </div>
          </div>
        </section>
      )}

      {groups.map(({ kind, title }) => {
        const own = posts.filter((post) => post.kind === kind);
        if (own.length === 0) return null;
        return (
          <section key={kind}>
            <h2 className="mb-4 text-xl font-bold">{title}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
              {own.map((post) => (
                <li key={post.id} className={kind === "quote" ? "col-span-2" : ""}>
                  <Link href={`/admin/share/${post.id}`} className="block hover:underline">
                    {post.picture && (
                      <span className="mb-2 block overflow-hidden rounded-xl border border-line bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small files of our own */}
                        <img
                          src={post.picture}
                          alt=""
                          loading="lazy"
                          className="aspect-[1200/670] w-full object-contain"
                        />
                      </span>
                    )}
                    {kind === "quote" && <span className="line-clamp-3 block">“{post.hook}”</span>}
                    <span className="block font-bold">{post.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
