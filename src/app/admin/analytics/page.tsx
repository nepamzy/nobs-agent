import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { Ranking } from "@/components/admin/ranking";
import { RevenuePinGate } from "@/components/admin/revenue-pin-gate";
import { VisitList } from "@/components/admin/visit-list";
import { VisitsChart } from "@/components/admin/visits-chart";
import { longDate, shortDate } from "@/lib/dates";
import { todayInNigeria } from "@/lib/nigeria-time";
import { isRevenuePinSet } from "@/lib/revenue-pin";
import { DAYS_SHOWN, getDayVisits, getVisitors, moveDay } from "@/lib/visitors";

export const metadata: Metadata = { title: "Visitors" };

const count = (n: number, one: string, many: string) => `${n.toLocaleString("en-NG")} ${n === 1 ? one : many}`;

function howLong(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return minutes === 0 ? `${Math.round(seconds)} seconds` : count(Math.round(seconds / 60), "minute", "minutes");
}

/** How many pages of a day are listed before the rest is folded away. */
const FIRST = 8;

function PageList({ pages }: { pages: { name: string; visits: number }[] }) {
  return (
    <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
      {pages.map((page) => (
        <li key={page.name} className="flex justify-between gap-4 border-b border-line py-2">
          <span className="min-w-0 break-words">{page.name}</span>
          <span className="font-bold tabular-nums">{page.visits}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const today = todayInNigeria();
  const { day } = await searchParams;
  const asked = day && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : today;

  const [session, visitors, visits, pinIsSet] = await Promise.all([
    auth(),
    getVisitors(asked),
    getDayVisits(asked),
    isRevenuePinSet(),
  ]);
  const { chosen } = visitors;

  const numbers = [
    { label: "today", value: visitors.today, before: `${visitors.yesterday} yesterday` },
    { label: "this month", value: visitors.month, before: `${visitors.lastMonth.toLocaleString("en-NG")} last month` },
    { label: "this year", value: visitors.year, before: `${visitors.lastYear.toLocaleString("en-NG")} last year` },
  ];

  return (
    <div className="grid gap-5">
      <p className="max-w-[62ch] text-muted">
        Visits to the public pages. Someone who comes back on another day counts again. Your own visits do not count,
        on any phone or computer where you have opened the admin.
      </p>

      <ul className="grid gap-3 sm:grid-cols-3">
        {numbers.map((number) => (
          <li key={number.label} className="glass rounded-2xl p-5">
            <p className="text-4xl font-bold tabular-nums">{number.value.toLocaleString("en-NG")}</p>
            <p className="text-lg font-bold">{number.label}</p>
            <p className="text-muted">{number.before}</p>
          </li>
        ))}
      </ul>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-7 text-xl font-bold">Visits a day, the last {DAYS_SHOWN} days</h2>
        <VisitsChart days={visitors.days} chosen={chosen.day} link={(day) => `/admin/analytics?day=${day}#day`} />

        <div id="day" className="mt-6 scroll-mt-24 border-t border-line pt-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="text-lg font-bold">
              {chosen.day === today ? "Today" : longDate(chosen.day)}: {count(chosen.visits, "visit", "visits")}
            </h3>
            <form action="/admin/analytics" className="flex items-end gap-2">
              <input
                type="date"
                name="day"
                defaultValue={chosen.day}
                max={today}
                aria-label="Another day"
                className="input w-auto"
              />
              <button type="submit" className="btn btn-line btn-sm">
                Show
              </button>
            </form>
          </div>
          <PageList pages={chosen.pages.slice(0, FIRST)} />
          {chosen.pages.length > FIRST && (
            <details className="mt-3">
              <summary className="link flex min-h-11 w-fit cursor-pointer items-center">
                {count(chosen.pages.length - FIRST, "more page", "more pages")}
              </summary>
              <PageList pages={chosen.pages.slice(FIRST)} />
            </details>
          )}
          {chosen.day === today && visitors.yesterday > 0 && (
            <Link href={`/admin/analytics?day=${moveDay(today, -1)}#day`} scroll={false} className="link mt-3 inline-flex min-h-11 items-center">
              Show yesterday
            </Link>
          )}
        </div>
      </section>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">
          Each visitor, {chosen.day === today ? "today" : longDate(chosen.day)}
        </h2>
        <p className="mt-1 text-muted">
          When they came and how long they stayed, in Nigerian time. Tap one to see the pages. Visitors have no names
          here. To see another day, choose it above.
        </p>
        <VisitList visits={visits} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">Where people come from</h2>
          <p className="mt-1 mb-5 text-muted">
            In the last {DAYS_SHOWN} days. WhatsApp and most apps don’t tell us, so use the links from{" "}
            <Link href="/admin/share" className="link">
              Posts to share
            </Link>
            . We can count those.
          </p>
          <Ranking rows={visitors.sources} empty="Nothing counted yet. This starts with the next visit." />
        </section>
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">What they open</h2>
          <p className="mt-1 mb-5 text-muted">Pages opened in the last {DAYS_SHOWN} days, by number of visits.</p>
          <Ranking rows={visitors.pages} empty="Nobody has opened a page yet." />
        </section>
      </div>

      {visitors.since && (
        <p className="text-muted">
          {count(visitors.ever, "visit", "visits")} since we started to count on {shortDate(visitors.since)}
          {visitors.seconds !== null && `, ${howLong(visitors.seconds)} each on average`}.
        </p>
      )}

      <RevenuePinGate pinIsSet={pinIsSet} canManagePin={session?.user.role === "ADMIN"} />
    </div>
  );
}
