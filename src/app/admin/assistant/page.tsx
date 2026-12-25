import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { dayAndTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Asked the assistant" };

const MOST = 100;
const WEEK = 7 * 24 * 60 * 60 * 1000;

/** The same question, whether it ends with "?" or not. */
const plain = (question: string) => question.toLowerCase().replace(/\s+/g, " ").replace(/[?!. ]+$/, "").trim();

/** What more than one visitor asked, the most asked first. */
function askedOften(questions: { question: string }[]) {
  const seen = new Map<string, { question: string; times: number }>();
  for (const { question } of questions) {
    const one = seen.get(plain(question));
    if (one) one.times += 1;
    else seen.set(plain(question), { question: question.trim(), times: 1 });
  }
  return [...seen.values()]
    .filter((one) => one.times > 1)
    .sort((a, b) => b.times - a.times)
    .slice(0, 8);
}

export default async function AskedPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  const { q = "", show } = await searchParams;
  const words = q.trim();
  const open = show === "unanswered";
  const now = new Date();

  const [total, week, unanswered, recent, rows] = await Promise.all([
    prisma.assistantQuestion.count(),
    prisma.assistantQuestion.count({ where: { createdAt: { gt: new Date(now.getTime() - WEEK) } } }),
    prisma.assistantQuestion.count({ where: { answered: false } }),
    prisma.assistantQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 1000, select: { question: true } }),
    prisma.assistantQuestion.findMany({
      where: {
        ...(open ? { answered: false } : {}),
        ...(words ? { question: { contains: words, mode: "insensitive" } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: MOST,
    }),
  ]);
  const often = askedOften(recent);

  const tab = (label: string, unansweredOnly: boolean) => {
    const query = new URLSearchParams({ ...(words ? { q: words } : {}), ...(unansweredOnly ? { show: "unanswered" } : {}) });
    return (
      <Link href={`/admin/assistant?${query}`} aria-current={open === unansweredOnly ? "true" : undefined} className="chip">
        {label}
      </Link>
    );
  };

  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <h1 className="display-md">Asked the assistant</h1>
        <p className="mt-1 max-w-[62ch] text-muted">
          What visitors ask the chat on the website. We keep the question and the answer, never who asked.
          {total > 0 && ` ${total} so far, ${week} in the last seven days.`}
        </p>
      </div>

      {total === 0 ? (
        <p className="glass rounded-2xl p-6 text-muted">Nobody has asked anything yet.</p>
      ) : (
        <>
          {often.length > 0 && (
            <section className="glass rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-bold">Asked more than once</h2>
              <p className="text-muted">Good things to write a blog post about.</p>
              <ul className="mt-3 divide-y divide-line">
                {often.map((one) => (
                  <li key={one.question} className="flex items-baseline justify-between gap-5 py-2.5">
                    <span>{one.question}</span>
                    <span className="shrink-0 font-semibold">{one.times} times</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid gap-4">
            <div className="flex flex-wrap gap-2">
              {tab("All questions", false)}
              {tab(`It had no answer (${unanswered})`, true)}
            </div>
            <form className="relative max-w-xl">
              <Search size={20} aria-hidden="true" className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
              {open && <input type="hidden" name="show" value="unanswered" />}
              <input
                type="search"
                name="q"
                defaultValue={words}
                placeholder="A word from the question"
                aria-label="Search the questions"
                className="input ps-12"
              />
            </form>

            {rows.length === 0 ? (
              <p className="text-muted">{words ? "No question has that word." : "It had an answer for everything."}</p>
            ) : (
              <ul className="glass divide-y divide-line rounded-2xl">
                {rows.map((row) => (
                  <li key={row.id}>
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 sm:px-6">
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold break-words">{row.question}</span>
                          <span className="block text-muted">
                            {dayAndTime(row.createdAt)}
                            {!row.answered && <span className="font-semibold text-bad">, no answer</span>}
                          </span>
                        </span>
                        <ChevronDown
                          size={22}
                          aria-hidden="true"
                          className="shrink-0 text-muted transition-transform group-open:rotate-180"
                        />
                      </summary>
                      <p className="max-w-[70ch] px-5 pb-5 break-words whitespace-pre-wrap text-muted sm:px-6">
                        {row.answer ?? (row.answered ? "The answer was not kept." : "The assistant could not answer.")}
                      </p>
                    </details>
                  </li>
                ))}
              </ul>
            )}
            {rows.length === MOST && <p className="text-muted">The newest {MOST}. Search to find older ones.</p>}
          </div>
        </>
      )}
    </div>
  );
}
