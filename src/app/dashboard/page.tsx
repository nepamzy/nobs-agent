import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { SavedForm } from "@/components/saved-form";
import { TestimonialCard } from "@/components/testimonial-card";
import { TestimonialThanks } from "@/components/testimonial-thanks";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { When } from "@/components/when";
import { bookingReference } from "@/lib/booking-emails";
import { moneyOf } from "@/lib/booking-money";
import { T } from "@/lib/i18n/language-context";
import { bookingsFor } from "@/lib/my-bookings";
import { nowInNigeria } from "@/lib/nigeria-time";
import { bookingStatus, meetingName, PROJECT_STEPS, projectStep } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { closeNotification, openNotification, sendConfirmLink } from "./actions";

export const metadata: Metadata = { title: "Your account" };

const DAY = 24 * 60 * 60 * 1000;

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const [{ email: emailResult }, session] = await Promise.all([searchParams, auth()]);
  const { id: userId, name, email } = session!.user;
  const { where: mine, hidden } = await bookingsFor(userId);

  const [updates, projects, bookings, hiddenCount] = await Promise.all([
    prisma.notification.findMany({ where: { userId, readAt: null }, orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({
      where: { clientUserId: userId },
      select: {
        id: true,
        title: true,
        status: true,
        testimonial: { select: { quote: true, approved: true, createdAt: true } },
        progress: { orderBy: { createdAt: "desc" }, take: 1, select: { percentage: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.booking.findMany({ where: mine, orderBy: { createdAt: "desc" }, take: 50 }),
    hidden ? prisma.booking.count({ where: hidden }) : 0,
  ]);

  const open = bookings.filter((b) => b.status === "PENDING" || b.status === "CONFIRMED");
  const due = bookings
    .filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED")
    .map((b) => ({ id: b.id, service: b.serviceInterest, money: moneyOf(b) }))
    .filter((b) => b.money.priced && b.money.remaining > 0);
  const now = nowInNigeria();
  const nextCall = open
    .filter((b) => b.scheduledFor > now)
    .sort((a, b) => a.scheduledFor.getTime() - b.scheduledFor.getTime())[0];
  const toReview = projects.find((p) => p.status === "DELIVERED" && !p.testimonial);
  const justWritten = projects.find((p) => p.testimonial && now.getTime() - p.testimonial.createdAt.getTime() < DAY)?.testimonial;
  const nothingYet = projects.length === 0 && bookings.length === 0;

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="display-md">
          <T values={{ name: name?.trim().split(/\s+/)[0] ?? "" }}>{"Hello, {name}"}</T>
        </h1>
        {!nothingYet && (
          <Link href="/dashboard/new-project" className="btn btn-line btn-sm bg-raised">
            <T>Start a new project</T>
          </Link>
        )}
      </header>

      {emailResult === "confirmed" && (
        <p role="status" className="glass rounded-2xl p-5 font-semibold text-good">
          <T>Your email is confirmed. Everything we have under it shows here now.</T>
        </p>
      )}

      {(hiddenCount > 0 || emailResult === "expired") && (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">
            {emailResult === "expired" ? <T>That link no longer works</T> : <T>We have more for you</T>}
          </h2>
          <p className="mt-1 mb-4 max-w-[60ch] text-muted">
            <T values={{ email: email ?? "" }}>
              {"There may be bookings under {email} that we made for you. Open the link we send there, and they show here."}
            </T>
          </p>
          <SavedForm
            action={sendConfirmLink}
            button="Email me the link"
            busy="Sending"
            done="Sent. Open it on this phone or computer."
          />
        </section>
      )}

      {updates.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>New for you</T>
          </h2>
          <ul className="grid gap-3">
            {updates.map((update) => (
              <li
                key={update.id}
                className="glass flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-bold">
                    <T>{update.title}</T>
                  </p>
                  {update.body && <p className="[overflow-wrap:anywhere] text-muted">{update.body}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {update.link && (
                    <form action={openNotification}>
                      <input type="hidden" name="id" value={update.id} />
                      <button className="btn btn-brand btn-sm">
                        <T>Open</T>
                      </button>
                    </form>
                  )}
                  <form action={closeNotification}>
                    <input type="hidden" name="id" value={update.id} />
                    <button className="link min-h-11">
                      <T>I’ve seen it</T>
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(due.length > 0 || nextCall) && (
        <div className={`grid gap-4 ${due.length === 1 && nextCall ? "xl:grid-cols-2" : ""}`}>
          {due.map(({ id, service, money }) => (
            <section key={id} className="on-brand flex flex-col items-start rounded-2xl p-5 sm:p-7">
              <h2 className="text-lg">
                {money.paid === 0 ? (
                  <T values={{ project: service }}>{"First payment for {project}"}</T>
                ) : (
                  <T values={{ project: service }}>{"Left to pay for {project}"}</T>
                )}
              </h2>
              <p className="mt-1 mb-5 text-4xl font-bold tabular-nums">
                {money.show(money.paid === 0 ? Math.min(money.deposit, money.remaining) : money.remaining)}
              </p>
              <Link href={`/pay/${id}`} className="btn btn-action mt-auto">
                {money.paid === 0 ? <T>Pay now</T> : <T>Pay another part</T>}
              </Link>
            </section>
          ))}
          {nextCall && (
            <section className="glass flex flex-col items-start rounded-2xl p-5 sm:p-7">
              <h2 className="flex items-center gap-2 text-lg text-muted">
                <CalendarClock size={20} aria-hidden="true" />
                <T>Your next call</T>
              </h2>
              <p className="mt-1 text-2xl font-bold">
                <When at={nextCall.scheduledFor} as="call" />
              </p>
              <p className="mt-1 text-muted">
                <T values={{ project: nextCall.serviceInterest }}>{"Nigerian time. About {project}."}</T>{" "}
                {nextCall.status === "PENDING" && <T>We still have to confirm it.</T>}
              </p>
            </section>
          )}
        </div>
      )}

      {justWritten && <TestimonialThanks quote={justWritten.quote} approved={justWritten.approved} />}
      {toReview && <TestimonialCard key={toReview.id} projectId={toReview.id} projectTitle={toReview.title} />}

      {projects.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>Your projects</T>
          </h2>
          <ul className="grid gap-3">
            {projects.map((project) => {
              const percent = project.status === "DELIVERED" ? 100 : (project.progress[0]?.percentage ?? 0);
              return (
                <li key={project.id}>
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="glass flex items-center gap-4 rounded-2xl p-5 hover:border-edge sm:p-6"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="text-lg font-bold">{project.title}</span>
                        <span className="text-muted">
                          <T>{PROJECT_STEPS[projectStep(project.status)].label}</T>
                        </span>
                      </span>
                      <span className="mt-3 block h-2 overflow-hidden rounded-full bg-field-strong">
                        <span className="block h-full rounded-full bg-good" style={{ width: `${percent}%` }} />
                      </span>
                    </span>
                    <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted rtl:rotate-180" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {bookings.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>Your bookings</T>
          </h2>
          <ul className="glass divide-y divide-line rounded-2xl px-5 sm:px-6">
            {bookings.map((booking) => (
              <li key={booking.id} className="py-4">
                <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-bold">
                    <T>{booking.serviceInterest}</T>
                  </span>
                  <span className="text-muted">
                    <T>{bookingStatus[booking.status]}</T>
                  </span>
                </p>
                <p className="text-muted">
                  <T>{meetingName[booking.meetingType] ?? booking.meetingType}</T>, <When at={booking.scheduledFor} as="short call" />
                </p>
                <p className="text-sm text-muted">
                  <T values={{ reference: bookingReference(booking.id) }}>{"Reference {reference}"}</T>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {nothingYet && (
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold">
            <T>Nothing is running yet</T>
          </h2>
          <p className="mt-2 max-w-[56ch] text-muted">
            <T>
              Tell us what you want built. Once we agree on it, you follow the work, the files and the payments from here.
            </T>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard/new-project" className="btn btn-action">
              <T>Start a project</T>
            </Link>
            <WhatsAppLink className="btn btn-line" message="Hello NOBS AGENT, I have an account and I want to ask something." />
          </div>
        </section>
      )}
    </div>
  );
}
