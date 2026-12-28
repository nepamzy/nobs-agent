import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { getPosts, postOfTheDay } from "@/lib/all-posts";
import { callTime, nowInNigeria } from "@/lib/nigeria-time";
import { meetingName } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { getReferralPartnerCount } from "@/lib/referral-partner-capacity";
import { waitingForUs } from "@/lib/waiting-for-us";

export default async function AdminOverviewPage() {
  const [session, waiting, calls, projects, posts, clients, partners, toShare] = await Promise.all([
    auth(),
    waitingForUs(),
    prisma.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] }, scheduledFor: { gt: nowInNigeria() } },
      orderBy: { scheduledFor: "asc" },
      take: 5,
    }),
    prisma.project.count(),
    prisma.blogPost.count(),
    prisma.client.count(),
    getReferralPartnerCount(),
    getPosts(),
  ]);
  const today = postOfTheDay(toShare);
  // Every project has a flyer, not only today's post.
  const flyers = toShare.filter((post) => (post.kind === "company" || post.kind === "work") && post.picture);

  const todo = [
    { count: waiting.leads, one: "new lead", many: "new leads", do: "Message them on WhatsApp", href: "/admin/leads" },
    { count: waiting.messages, one: "message", many: "messages", do: "Open the inbox", href: "/admin/inbox" },
    {
      count: waiting.bookings,
      one: "booking to confirm",
      many: "bookings to confirm",
      do: "Set the price and confirm",
      href: "/admin/bookings",
    },
  ];
  const site = [
    { count: projects, label: projects === 1 ? "project" : "projects", href: "/admin/portfolio" },
    { count: posts, label: posts === 1 ? "blog post" : "blog posts", href: "/admin/blog" },
    { count: clients, label: clients === 1 ? "client" : "clients", href: "/admin/clients" },
    { count: partners, label: partners === 1 ? "partner" : "partners", href: "/admin/partners" },
  ];

  return (
    <div className="grid gap-9">
      <h1 className="display-md">Hello, {session?.user.name?.trim().split(/\s+/)[0]}</h1>

      <section>
        <h2 className="mb-3 text-xl font-bold">Waiting for you</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {todo.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex h-full flex-col rounded-2xl p-5 ${item.count > 0 ? "on-brand" : "glass"}`}
              >
                <span className="text-4xl font-bold tabular-nums">{item.count}</span>
                <span className="text-lg font-bold">{item.count === 1 ? item.one : item.many}</span>
                <span className="mt-1 text-muted">{item.count > 0 ? item.do : "Nothing to do"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Next calls</h2>
        {calls.length === 0 ? (
          <p className="glass rounded-2xl p-5 text-muted">No calls are planned.</p>
        ) : (
          <ul className="glass divide-y divide-line rounded-2xl">
            {calls.map((call) => (
              <li key={call.id}>
                <Link href={`/admin/bookings/${call.id}`} className="flex items-center gap-4 p-5 hover:underline">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold">{callTime(call.scheduledFor, "short")}</span>
                    <span className="block text-muted">
                      {call.fullName}, {call.serviceInterest}. {meetingName[call.meetingType] ?? call.meetingType}
                      {call.status === "PENDING" && ", not confirmed yet"}
                    </span>
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {today && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Post something today</h2>
          <Link
            href={`/admin/share/${today.id}`}
            className="glass flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl p-4 hover:underline sm:flex-nowrap sm:p-5"
          >
            {today.picture && (
              // eslint-disable-next-line @next/next/no-img-element -- a small file of our own
              <img src={today.picture} alt="" className="w-full rounded-lg sm:w-44 sm:shrink-0" />
            )}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-3 block text-lg font-bold">{today.hook}</span>
              <span className="block text-muted">The picture and the text are ready to share.</span>
            </span>
            <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
          </Link>
          {flyers.length > 0 && (
            <>
              <h3 className="mt-6 mb-3 font-bold">Or a flyer for the company or one of our projects</h3>
              <ul className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
                {flyers.map((flyer) => (
                  <li key={flyer.id} className="w-40 shrink-0 snap-start sm:w-48">
                    <Link href={`/admin/share/${flyer.id}`} className="block hover:underline">
                      <span className="mb-2 block overflow-hidden rounded-xl border border-line bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small files of our own */}
                        <img src={flyer.picture} alt="" loading="lazy" className="aspect-[1200/670] w-full object-contain" />
                      </span>
                      <span className="line-clamp-2 block font-bold">{flyer.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/admin/share" className="link inline-flex min-h-11 items-center">
                See every post to share
              </Link>
            </>
          )}
        </section>
      )}

      <section>
        <h2 className="mb-1 text-xl font-bold">On the website</h2>
        <ul className="flex flex-wrap gap-x-7">
          {site.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="link inline-flex min-h-11 items-center">
                {item.count} {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
