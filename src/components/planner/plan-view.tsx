"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { PackageIllustration } from "@/components/package-illustration";
import { ProjectPicture } from "@/components/project-picture";
import { TickList } from "@/components/tick-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";
import { readablePhone } from "@/lib/whatsapp-link";
import { BriefBook } from "./brief-book";
import type { Answers, Plan } from "./plan";

export function PlanView({
  plan,
  answers,
  run,
  sent,
  change,
  after,
}: {
  plan: Plan;
  answers: Answers;
  run: string | null;
  /** They left their number and we have it. */
  sent: boolean;
  change: () => void;
  after: ReactNode;
}) {
  const { tx } = useLanguage();
  const first = answers.name.split(/\s+/)[0];
  const extra = answers.extra.trim();
  const wants = [...answers.needs.map((need) => tx(need)), extra].filter(Boolean);
  const brief = [
    run && tx("I run {what}", { what: run }),
    wants.length > 0 && `${tx("It should:")}\n${wants.map((want) => `- ${want}`).join("\n")}`,
    answers.timing && tx(answers.timing),
  ]
    .filter(Boolean)
    .join("\n\n");
  const message = [
    tx("Hello NOBS AGENT, this is my plan from your website."),
    brief,
    tx("Package: {name}", { name: tx(plan.package.name) }),
  ].join("\n\n");

  return (
    <>
      <section className="on-blaze">
        <div className="wrap grid items-center gap-x-14 gap-y-10 pt-[clamp(2.25rem,1.25rem+3.5vw,4.5rem)] pb-[clamp(3rem,2rem+4vw,5.5rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <h1 data-start tabIndex={-1} className="display-lg max-w-[16ch] focus:outline-none">
              {first ? tx("Here is your plan, {name}", { name: first }) : tx("Here is your plan")}
            </h1>
            <p className="lead mt-5 max-w-[48ch]">
              {sent
                ? tx("We have it too, and we will message {phone} on WhatsApp within one business day.", {
                    phone: readablePhone(answers.phone),
                  })
                : tx("We don’t have it yet. Send it to us on WhatsApp, or take it to a free call.")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <WhatsAppLink className="btn btn-brand" message={message}>
                {sent ? tx("Talk about it now") : tx("Send it on WhatsApp")}
              </WhatsAppLink>
              <Link
                href={`/booking?${new URLSearchParams({ service: plan.package.name, notes: brief })}`}
                className="btn btn-line"
              >
                {tx("Book a free call")}
              </Link>
            </div>
            <button type="button" onClick={change} className="link mt-5 min-h-11">
              {tx("Change my answers")}
            </button>
          </div>
          <BriefBook answers={answers} run={run} />
        </div>
      </section>

      <section className="wrap section">
        <div className="grid items-start gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <PackageIllustration
            name={plan.package.name}
            sizes="(min-width: 1024px) 40rem, 92vw"
            className="rounded-2xl"
          />
          <div>
            <h2 className="display-md">{tx("Your package is {name}", { name: tx(plan.package.name) })}</h2>
            <p className="lead mt-3">{tx(plan.package.line)}</p>
            <p className="mt-5 text-lg font-bold">{tx(plan.package.timeline)}</p>
            <p className="mt-1 text-muted">
              {tx("After the first call you get one fixed price and a date, in writing.")}
            </p>
            <Link href={`/pricing#${plan.package.slug}`} className="link mt-4 inline-flex min-h-11 items-center">
              {tx("Everything in this package")}
            </Link>
          </div>
        </div>

        {(plan.tasks.length > 0 || extra || plan.assistant.length > 0) && (
          <div className="mt-14 grid gap-x-14 gap-y-10 lg:grid-cols-2">
            {(plan.tasks.length > 0 || extra) && (
              <div>
                <h3 className="text-xl font-bold">{tx("What it will do")}</h3>
                <dl className="mt-4 border-t border-line">
                  {plan.tasks.map((task) => (
                    <div key={task.title} className="border-b border-line py-3.5">
                      <dt className="text-lg font-bold">{tx(task.title)}</dt>
                      {task.text && <dd className="text-muted">{tx(task.text)}</dd>}
                    </div>
                  ))}
                  {extra && (
                    <div className="border-b border-line py-3.5">
                      <dt className="text-lg font-bold break-words">{extra}</dt>
                      <dd className="text-muted">{tx("We talk this one through on the call.")}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
            {plan.assistant.length > 0 && (
              <div>
                <h3 className="text-xl font-bold">{tx("What the assistant takes care of")}</h3>
                <TickList items={plan.assistant} className="mt-5" />
              </div>
            )}
          </div>
        )}
      </section>

      {plan.project && (
        <section className="on-lilac">
          <div className="wrap section grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <div>
              <h2 className="display-md">{tx("We have built something like it")}</h2>
              <p className="lead mt-3">{tx("Look at {name}, and imagine your own name on it.", { name: plan.project.name })}</p>
              <Link href={`/portfolio/${plan.project.slug}`} className="btn btn-brand mt-6">
                {tx("See the project")}
              </Link>
            </div>
            <Link href={`/portfolio/${plan.project.slug}`} aria-label={plan.project.name}>
              <ProjectPicture project={plan.project} sizes="(max-width: 1024px) 92vw, 44rem" />
            </Link>
          </div>
        </section>
      )}

      {after}
    </>
  );
}
