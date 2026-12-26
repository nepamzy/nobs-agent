import "server-only";
import { sourceName } from "@/lib/came-from";
import { todayInNigeria } from "@/lib/nigeria-time";
import { prisma } from "@/lib/prisma";
import { siteMap } from "@/lib/site-map";

// Our own count of who opens the public pages. Everyone gets a new random
// number each day, so one person who comes on two days counts as two visits.
// Days are Nigerian days.

export const DAYS_SHOWN = 30;

type Row = { name: string; visits: number };

const pageNames = new Map(siteMap.filter((page) => page.access === "public").map((page) => [page.href, page.label]));
const pageName = (path: string) => pageNames.get(path) ?? path;

/** 2026-12-25 moved by a number of days. */
export function moveDay(day: string, by: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

const named = (rows: { key: string; visits: number }[], name: (key: string) => string): Row[] => {
  const together = new Map<string, number>();
  for (const row of rows) together.set(name(row.key), (together.get(name(row.key)) ?? 0) + row.visits);
  return [...together].map(([key, visits]) => ({ name: key, visits })).sort((a, b) => b.visits - a.visits);
};

export type Visit = {
  id: string;
  startedAt: Date;
  /** Time the pages were on screen. Null when the browser never said. */
  seconds: number | null;
  device: string | null;
  from: string | null;
  pages: { id: string; at: Date; name: string; seconds: number | null }[];
};

/** Everyone who came on one day, the latest first. */
export async function getDayVisits(day: string): Promise<Visit[]> {
  const start = new Date(`${day}T00:00:00+01:00`);
  const rows = await prisma.pageView.findMany({
    where: { createdAt: { gte: start, lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) } },
    orderBy: { createdAt: "asc" },
  });
  const visits = new Map<string, Visit>();
  for (const row of rows) {
    const key = row.visitorHash ?? row.id;
    const visit =
      visits.get(key) ??
      ({ id: key, startedAt: row.createdAt, seconds: null, device: row.device, from: null, pages: [] } satisfies Visit);
    const seconds = row.durationMs === null ? null : Math.round(row.durationMs / 1000);
    if (seconds !== null) visit.seconds = (visit.seconds ?? 0) + seconds;
    // Older visits hold the address of our own page here. Those have a slash.
    if (!visit.from && row.referrer && row.referrer !== "direct" && !row.referrer.includes("/")) visit.from = sourceName(row.referrer);
    visit.pages.push({ id: row.id, at: row.createdAt, name: pageName(row.path), seconds });
    visits.set(key, visit);
  }
  return [...visits.values()].reverse();
}

export async function getVisitors(chosen: string) {
  const today = todayInNigeria();
  const month = today.slice(0, 7);
  const lastMonth = moveDay(`${month}-01`, -1).slice(0, 7);
  const year = today.slice(0, 4);
  const from = moveDay(today, 1 - DAYS_SHOWN);

  const [[totals], perDay, sources, pages, chosenPages, [chosenTotal]] = await Promise.all([
    prisma.$queryRaw<
      {
        today: number;
        yesterday: number;
        month: number;
        lastMonth: number;
        year: number;
        lastYear: number;
        ever: number;
        since: Date | null;
        seconds: number | null;
      }[]
    >`
      select
        count(distinct "visitorHash") filter (where day = ${today})::int as "today",
        count(distinct "visitorHash") filter (where day = ${moveDay(today, -1)})::int as "yesterday",
        count(distinct "visitorHash") filter (where left(day, 7) = ${month})::int as "month",
        count(distinct "visitorHash") filter (where left(day, 7) = ${lastMonth})::int as "lastMonth",
        count(distinct "visitorHash") filter (where left(day, 4) = ${year})::int as "year",
        count(distinct "visitorHash") filter (where left(day, 4) = ${String(Number(year) - 1)})::int as "lastYear",
        count(distinct "visitorHash")::int as "ever",
        min("createdAt") as "since",
        (sum("durationMs") / 1000.0 / nullif(count(distinct "visitorHash") filter (where "durationMs" is not null), 0))::float8 as "seconds"
      from (select *, to_char("createdAt" + interval '1 hour', 'YYYY-MM-DD') as day from "PageView") v`,
    prisma.$queryRaw<{ day: string; visits: number }[]>`
      select to_char("createdAt" + interval '1 hour', 'YYYY-MM-DD') as "day", count(distinct "visitorHash")::int as "visits"
      from "PageView"
      where "createdAt" + interval '1 hour' >= ${from}::date
      group by 1`,
    // Older visits hold the address of our own page here. Those have a slash.
    prisma.$queryRaw<{ key: string; visits: number }[]>`
      select "referrer" as "key", count(distinct "visitorHash")::int as "visits"
      from "PageView"
      where "createdAt" + interval '1 hour' >= ${from}::date and "referrer" is not null and "referrer" not like '%/%'
      group by 1`,
    prisma.$queryRaw<{ key: string; visits: number }[]>`
      select "path" as "key", count(distinct "visitorHash")::int as "visits"
      from "PageView"
      where "createdAt" + interval '1 hour' >= ${from}::date
      group by 1`,
    prisma.$queryRaw<{ key: string; visits: number }[]>`
      select "path" as "key", count(distinct "visitorHash")::int as "visits"
      from "PageView"
      where ("createdAt" + interval '1 hour')::date = ${chosen}::date
      group by 1`,
    prisma.$queryRaw<{ visits: number }[]>`
      select count(distinct "visitorHash")::int as "visits"
      from "PageView"
      where ("createdAt" + interval '1 hour')::date = ${chosen}::date`,
  ]);

  const byDay = new Map(perDay.map((row) => [row.day, row.visits]));
  return {
    ...totals,
    days: Array.from({ length: DAYS_SHOWN }, (_, i) => {
      const day = moveDay(from, i);
      return { day, visits: byDay.get(day) ?? 0 };
    }),
    sources: named(sources, sourceName),
    pages: named(pages, pageName).slice(0, 10),
    chosen: { day: chosen, visits: chosenTotal.visits, pages: named(chosenPages, pageName) },
  };
}
