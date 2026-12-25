import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Mail, Phone } from "lucide-react";
import { AskForTestimonial } from "@/components/admin/ask-for-testimonial";
import { ClientFields } from "@/components/admin/client-fields";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { JoinAccountForm } from "@/components/admin/join-account-form";
import { StartNotes } from "@/components/admin/start-notes";
import { StartProject } from "@/components/admin/start-project";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { SavedForm } from "@/components/saved-form";
import { readableAmount } from "@/lib/booking-currencies";
import { moneyOf } from "@/lib/booking-money";
import { shortDate } from "@/lib/dates";
import { bookingStatus, PROJECT_STEPS, projectStep } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { reviewMessage, reviewUrl } from "@/lib/review-link";
import { answeredText, readAnswers } from "@/lib/scoping-notes";
import { readablePhone, whatsappLinkTo, whatsappShare } from "@/lib/whatsapp-link";
import { deleteClient, updateClient } from "../actions";

export const metadata: Metadata = { title: "Client" };

type Row = { id: string; href: string; title: string; text: string };

function Rows({ title, empty, rows, children }: { title: string; empty: string; rows: Row[]; children?: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-muted">{empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {rows.map((row) => (
            <li key={row.id}>
              <Link href={row.href} className="group flex items-center gap-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold group-hover:underline">{row.title}</span>
                  <span className="block text-muted">{row.text}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {children}
    </section>
  );
}

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await prisma.client.findUnique({ where: { id }, include: { user: true } });
  if (!client) notFound();
  const { user } = client;

  const [bookings, projects, briefs, testimonials, lastMessage] = await Promise.all([
    prisma.booking.findMany({
      where: user ? { OR: [{ clientId: id }, { userId: user.id }] } : { clientId: id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      where: user ? { OR: [{ clientId: id }, { clientUserId: user.id }] } : { clientId: id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.clientBrief.findMany({ where: { clientId: id }, orderBy: { createdAt: "desc" } }),
    prisma.testimonial.findMany({ where: { clientId: id }, orderBy: { createdAt: "desc" } }),
    user
      ? prisma.message.findFirst({
          where: { projectId: null, OR: [{ senderId: user.id, recipientId: null }, { recipientId: user.id }] },
          orderBy: { createdAt: "desc" },
        })
      : null,
  ]);

  // What they paid so far, one amount for each currency.
  const paid = new Map<string, number>();
  for (const booking of bookings) {
    const money = moneyOf(booking);
    if (money.paid > 0) paid.set(money.currency, (paid.get(money.currency) ?? 0) + money.paid);
  }
  const paidText = [...paid].map(([currency, amount]) => readableAmount(amount, currency)).join(" and ");

  const first = client.name.trim().split(/\s+/)[0];
  const chat = whatsappLinkTo(user?.phone, `Hello ${first}, this is NOBS AGENT.`);
  const review = reviewUrl(id);

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/clients" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All clients
        </Link>
        <h1 className="display-md">{client.name}</h1>
        <p className="text-muted">
          {[client.organization, client.sector].filter(Boolean).join(", ")}
          {client.organization || client.sector ? ", client since " : "Client since "}
          {shortDate(client.createdAt)}
        </p>
        {user && !user.deletedAt && (
          <p>
            <a href={`mailto:${user.email}`} className="link break-all">
              {user.email}
            </a>
          </p>
        )}
        {user?.deletedAt && (
          <p className="mt-2 font-semibold text-bad">
            Their account was deleted on {shortDate(user.deletedAt)}.{" "}
            <Link href="/admin/trash" className="link">
              Bring it back
            </Link>
          </p>
        )}
        {user && !user.deletedAt && (
          <div className="mt-4 flex flex-wrap gap-3">
            {chat && (
              <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-brand btn-sm">
                <WhatsAppIcon size={18} />
                Message on WhatsApp
              </a>
            )}
            <Link href={`/admin/messages/${user.id}`} className="btn btn-line btn-sm">
              <Mail size={18} aria-hidden="true" />
              Write in their account
            </Link>
            {user.phone && (
              <a href={`tel:${user.phone}`} className="btn btn-line btn-sm">
                <Phone size={18} aria-hidden="true" />
                Call {readablePhone(user.phone)}
              </a>
            )}
          </div>
        )}
        {lastMessage && (
          <p className="mt-4 max-w-[62ch] text-muted">
            Last message, {lastMessage.recipientId ? "from us" : `from ${first}`}: “
            {lastMessage.body.length > 140 ? `${lastMessage.body.slice(0, 140).trimEnd()}…` : lastMessage.body}”
          </p>
        )}
      </div>

      <Rows
        title="Bookings"
        empty="No bookings yet."
        rows={bookings.map((booking) => {
          const money = moneyOf(booking);
          return {
            id: booking.id,
            href: `/admin/bookings/${booking.id}`,
            title: booking.serviceInterest,
            text: `${bookingStatus[booking.status]}${
              money.total > 0 ? `, ${money.show(money.paid)} of ${money.show(money.total)} paid` : ""
            }`,
          };
        })}
      >
        {paidText && <p className="mt-3 border-t border-line pt-3 font-semibold">{paidText} paid so far</p>}
      </Rows>

      <Rows
        title="Projects"
        empty="No projects yet."
        rows={projects.map((project) => ({
          id: project.id,
          href: `/admin/portfolio/${project.id}/edit`,
          title: project.title,
          text: project.clientUserId ? PROJECT_STEPS[projectStep(project.status)].label : "Only on the website",
        }))}
      >
        {user && !user.deletedAt && <StartProject clientUserId={user.id} />}
      </Rows>

      <Rows
        title="Scoping notes"
        empty="Nothing noted yet. Tick the questions off while you talk to them."
        rows={briefs.map((brief) => ({
          id: brief.id,
          href: `/admin/clients/${id}/briefs/${brief.id}`,
          title: brief.packageName,
          text: `${answeredText(readAnswers(brief.answers))}, ${shortDate(brief.createdAt)}`,
        }))}
      >
        <details className="mt-4">
          <summary className="btn btn-line btn-sm w-fit cursor-pointer list-none">Start new notes</summary>
          <div className="mt-4 border-t border-line pt-4">
            <StartNotes clientId={id} wants={bookings[0]?.serviceInterest} />
          </div>
        </details>
      </Rows>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">What they say about us</h2>
        {testimonials.map((t) => (
          <blockquote key={t.id} className="mt-3 max-w-[70ch]">
            <p>“{t.quote}”</p>
            <footer className="text-muted">
              {t.rating} of 5 stars,{" "}
              <Link href="/admin/testimonials" className="link">
                {t.approved ? "on the website" : "waiting for you"}
              </Link>
            </footer>
          </blockquote>
        ))}
        <div className="mt-4">
          <AskForTestimonial
            clients={[{ id, label: client.name, link: review, chat: whatsappShare(user?.phone, reviewMessage(client.name, review)) }]}
          />
        </div>
      </section>

      <details className="glass rounded-2xl p-5 sm:p-6">
        <summary className="cursor-pointer text-xl font-bold">Change their details</summary>
        <div className="mt-4">
          <SavedForm action={updateClient} button="Save" busy="Saving" done="Saved." look="btn-line">
            <ClientFields client={client} />
          </SavedForm>
        </div>
      </details>

      {!user?.deletedAt && (
        <details className="px-1">
          <summary className="link w-fit cursor-pointer py-2">Join an earlier account, or delete</summary>
          {user && (
            <div className="mt-3">
              <JoinAccountForm userId={user.id} />
            </div>
          )}
          <form action={deleteClient} className="mt-6">
            <input type="hidden" name="id" value={id} />
            <ConfirmSubmit
              message={
                user
                  ? `Delete ${client.name}'s account? They can sign up again with the same email. Bookings and payments stay on file, and you can bring the account back from "Deleted".`
                  : `Delete ${client.name}? Their projects and bookings stay on file, their testimonials go. You cannot undo this.`
              }
              className="btn btn-line btn-sm text-bad"
            >
              Delete {first}
            </ConfirmSubmit>
          </form>
        </details>
      )}
    </div>
  );
}
