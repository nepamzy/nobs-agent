"use client";

import { Suspense, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { sendLead, type LeadField } from "@/lib/send-lead";
import { BriefBook } from "./brief-book";
import { PlanView } from "./plan-view";
import { makePlan, NO_ANSWERS, OTHER, tasksFor, timings, type Answers, type PlannerData } from "./plan";

const LAST = 3;

type Props = {
  data: PlannerData;
  /** Shown under the plan: how a project goes and how it is paid for. */
  after: ReactNode;
};

type State = { step: number; answers: Answers; sent: boolean };

// The answers stay while someone looks at another page of the site and comes
// back, as long as they came through the same link.
let kept: { link: string; state: State } | null = null;

function keep(link: string, state: State) {
  kept = { link, state };
}

/** Four questions, and a plan at the end. A link can answer the first one: ?for=schools or ?package=seo. */
export function Planner(props: Props) {
  return (
    <Suspense fallback={<Questions {...props} link="" />}>
      <FromLink {...props} />
    </Suspense>
  );
}

function FromLink(props: Props) {
  const link = useSearchParams().toString();
  return <Questions key={link} {...props} link={link} />;
}

function begin(link: string, data: PlannerData): State {
  if (kept?.link === link) return kept.state;
  const sector = data.sectors.find((s) => s.slug === new URLSearchParams(link).get("for"));
  return { step: sector ? 1 : 0, answers: { ...NO_ANSWERS, sector: sector?.slug ?? null }, sent: false };
}

function Questions({ data, after, link }: Props & { link: string }) {
  const { tx } = useLanguage();
  const [state, setState] = useState(() => begin(link, data));
  const [other, setOther] = useState(state.answers.sector === OTHER);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<{ text: string; field?: LeadField } | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const { step, answers } = state;

  // Someone who comes from a package without a business of its own already
  // knows what they want: the second question then lists what is in it.
  const chosen = data.packages.find((p) => p.slug === new URLSearchParams(link).get("package") && !p.sector);
  const sector = data.sectors.find((s) => s.slug === answers.sector);
  const run = sector ? tx(sector.run) : answers.business.trim() || null;

  function update(changes: Partial<State>) {
    const next = { ...state, ...changes };
    keep(link, next);
    setState(next);
  }

  /** Goes to a question and puts the reader at the top of it. */
  function go(to: number, given: Partial<Answers> = {}, more: Partial<State> = {}) {
    update({ step: to, answers: { ...answers, ...given }, ...more });
    setProblem(null);
    requestAnimationFrame(() => top.current?.querySelector<HTMLElement>("[data-start]")?.focus());
  }

  function pickSector(slug: string) {
    // Another business does other things, so the choices start again.
    go(1, slug === answers.sector ? {} : { sector: slug, business: "", needs: [], extra: "" });
  }

  function writeSector(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const business = String(new FormData(event.currentTarget).get("business") ?? "").trim();
    if (business.length < 2) return;
    go(1, answers.sector === OTHER ? { business } : { sector: OTHER, business, needs: [], extra: "" });
  }

  async function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const field = (name: string) => String(new FormData(form).get(name) ?? "").trim();
    const given = { name: field("name"), phone: field("phone") };
    setSending(true);
    setProblem(null);
    // The studio reads these, so they stay in English.
    const result = await sendLead({
      ...given,
      business: sector?.run ?? answers.business,
      needs: [...answers.needs, answers.extra.trim()].filter(Boolean).map((need) => need.slice(0, 120)),
      timing: answers.timing ?? undefined,
      service: makePlan(data, answers, chosen).package.name,
      website: field("website"),
      page: "/start",
    });
    setSending(false);
    if (result.ok) return go(LAST + 1, given, { sent: true });
    update({ answers: { ...answers, ...given } });
    setProblem({ text: result.error, field: result.field });
    form.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
  }

  if (step > LAST) {
    return (
      <div ref={top}>
        <PlanView
          plan={makePlan(data, answers, chosen)}
          answers={answers}
          run={run}
          sent={state.sent}
          change={() => go(0)}
          after={after}
        />
      </div>
    );
  }

  const heading = (text: string, help?: string) => (
    <>
      <h2 data-start tabIndex={-1} className="text-2xl font-bold text-balance focus:outline-none sm:text-[1.75rem] sm:leading-tight">
        {tx(text)}
      </h2>
      {help && <p className="mt-1.5 text-muted">{tx(help)}</p>}
    </>
  );
  const describe = (field: LeadField) =>
    problem?.field === field ? { "aria-invalid": true, "aria-describedby": "planner-problem" } : {};

  return (
    <section className="on-blaze">
      <div className="wrap pt-[clamp(2rem,1.25rem+3vw,4rem)] pb-[clamp(3rem,2rem+4vw,6rem)]">
        <header className={step > 0 ? "max-lg:hidden" : ""}>
          <h1 className="display-lg max-w-[20ch]">{tx("Four questions, and you have a plan")}</h1>
          <p className="lead mt-4 max-w-[56ch]">
            {tx("You will see which package fits, how long it takes and what we have built like it. No account needed.")}
          </p>
        </header>

        <div
          ref={top}
          className={`grid items-start gap-x-14 gap-y-9 lg:mt-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] ${step > 0 ? "" : "mt-7"}`}
        >
          <div className="on-paper rounded-3xl p-5 sm:p-8">
            <div className="mb-4 flex min-h-11 items-center justify-between gap-4">
              <p className="text-muted">{tx("Question {n} of {all}", { n: step + 1, all: LAST + 1 })}</p>
              {step > 0 && (
                <button type="button" onClick={() => go(step - 1)} className="link inline-flex min-h-11 items-center gap-1.5">
                  <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
                  {tx("Back")}
                </button>
              )}
            </div>

            {step === 0 && (
              <>
                {heading("What do you run?")}
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {data.sectors.map((s) => (
                    <button
                      key={s.slug}
                      type="button"
                      aria-pressed={!other && s.slug === answers.sector}
                      onClick={() => {
                        setOther(false);
                        pickSector(s.slug);
                      }}
                      className="chip min-h-12 whitespace-normal text-start"
                    >
                      {tx(s.run)}
                    </button>
                  ))}
                  <button type="button" aria-pressed={other} onClick={() => setOther(true)} className="chip min-h-12">
                    {tx("something else")}
                  </button>
                </div>
                {other && (
                  <form onSubmit={writeSector} className="mt-6">
                    <label htmlFor="planner-business" className="field-label">
                      {tx("Tell us in a few words")}
                    </label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        id="planner-business"
                        name="business"
                        autoFocus
                        required
                        minLength={2}
                        maxLength={80}
                        defaultValue={answers.business}
                        placeholder={tx("a laundry in Barnawa")}
                        className="input"
                      />
                      <button type="submit" className="btn btn-action shrink-0">
                        {tx("Next question")}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}

            {step === 1 && (
              <>
                {heading(
                  chosen ? "What do you need most from it?" : "What should it do for you?",
                  "Choose as many as you like.",
                )}
                <ul className="mt-5 border-t border-line">
                  {tasksFor(sector, chosen).map((task) => (
                    <li key={task.title} className="border-b border-line">
                      <label className="flex cursor-pointer gap-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={answers.needs.includes(task.title)}
                          onChange={(e) =>
                            update({
                              answers: {
                                ...answers,
                                needs: e.target.checked
                                  ? [...answers.needs, task.title]
                                  : answers.needs.filter((need) => need !== task.title),
                              },
                            })
                          }
                          className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-brand"
                        />
                        <span className="min-w-0">
                          <span className="block text-lg leading-snug font-bold">{tx(task.title)}</span>
                          {task.text && <span className="mt-0.5 block text-muted">{tx(task.text)}</span>}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <label htmlFor="planner-extra" className="field-label mt-5">
                  {tx("Anything else it should do?")}
                </label>
                <input
                  id="planner-extra"
                  value={answers.extra}
                  maxLength={120}
                  onChange={(e) => update({ answers: { ...answers, extra: e.target.value } })}
                  className="input"
                />
                <button type="button" onClick={() => go(2)} className="btn btn-action mt-6 w-full sm:w-auto">
                  {answers.needs.length > 0 || answers.extra.trim() ? tx("Next question") : tx("I’m not sure yet")}
                </button>
              </>
            )}

            {step === 2 && (
              <>
                {heading("When do you need it?")}
                <div className="mt-5 grid gap-3">
                  {timings.map((timing) => (
                    <button
                      key={timing}
                      type="button"
                      aria-pressed={timing === answers.timing}
                      onClick={() => go(3, { timing })}
                      className="chip min-h-16 rounded-2xl px-5 text-start text-lg whitespace-normal"
                    >
                      {tx(timing)}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === LAST && (
              <>
                {heading("Who is the plan for?", "We message you about it on WhatsApp within one business day.")}
                <form onSubmit={finish} noValidate className="mt-5 grid gap-4">
                  <div>
                    <label htmlFor="planner-name" className="field-label">
                      {tx("Your name")}
                    </label>
                    <input
                      id="planner-name"
                      name="name"
                      autoComplete="name"
                      maxLength={100}
                      defaultValue={answers.name}
                      required
                      className="input"
                      {...describe("name")}
                    />
                  </div>
                  <div>
                    <label htmlFor="planner-phone" className="field-label">
                      {tx("Your WhatsApp number")}
                    </label>
                    <input
                      id="planner-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={40}
                      defaultValue={answers.phone}
                      placeholder="0803 123 4567"
                      required
                      className="input"
                      {...describe("phone")}
                    />
                  </div>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                  {problem && (
                    <p id="planner-problem" role="alert" className="font-semibold text-bad">
                      {tx(problem.text)}
                    </p>
                  )}
                  <button type="submit" disabled={sending} className="btn btn-action">
                    {sending ? tx("Sending") : tx("Show my plan")}
                  </button>
                </form>
                <button type="button" onClick={() => go(LAST + 1)} className="link mt-3 min-h-11">
                  {tx("Show it without leaving my number")}
                </button>
              </>
            )}
          </div>

          <BriefBook answers={answers} run={run} />
        </div>
      </div>
    </section>
  );
}
