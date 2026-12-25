import type { Metadata } from "next";
import Link from "next/link";
import type { LeadStatus } from "@prisma/client";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { SavedForm } from "@/components/saved-form";
import { dayAndTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { readablePhone, whatsappLinkTo } from "@/lib/whatsapp-link";
import { deleteLead, saveLeadNote } from "./actions";
import { LeadContact, LeadStatusPicker } from "./lead-tools";

export const metadata: Metadata = { title: "Leads" };

const tabs: { status: LeadStatus; label: string; empty: string }[] = [
  { status: "NEW", label: "New", empty: "Nobody is waiting. New people show here, and we email you about each one." },
  { status: "CONTACTED", label: "Contacted", empty: "Nobody here. Once you message or call a new lead, they move here." },
  { status: "WON", label: "Became clients", empty: "Nobody yet. Set a lead to “Became a client” to keep count." },
  { status: "CLOSED", label: "Closed", empty: "Nobody here." },
];

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const tab = tabs.find((t) => t.status === status) ?? tabs[0];

  const [leads, counts] = await Promise.all([
    prisma.lead.findMany({ where: { status: tab.status }, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: LeadStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <h1 className="display-md">Leads</h1>
      <p className="mt-2 max-w-[62ch] text-muted">
        People who left their WhatsApp number on the website, from the planner or the short form. Write to them while
        they still think about it.
      </p>

      <ul className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <li key={t.status}>
            <Link
              href={t === tabs[0] ? "/admin/leads" : `/admin/leads?status=${t.status}`}
              aria-current={t === tab ? "page" : undefined}
              className="chip"
            >
              {t.label} ({countOf(t.status)})
            </Link>
          </li>
        ))}
      </ul>

      {leads.length === 0 && <p className="glass mt-5 rounded-2xl p-6 text-muted">{tab.empty}</p>}

      <ul className="mt-5 grid gap-4">
        {leads.map((lead) => {
          const first = lead.name.split(/\s+/)[0];
          const about = lead.service ?? lead.business;
          const hello = `Hello ${first}, this is NOBS AGENT. You left your number on our website${about ? ` about ${about}` : ""}. When is a good time to talk?`;
          const facts: [string, string | null][] = [
            ["Runs", lead.business],
            ["Wants it to", lead.needs.join(", ")],
            ["When", lead.timing],
            ["Package", lead.service],
            ["Came through", lead.via],
          ];
          return (
            <li key={lead.id} className="glass rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                <div>
                  <h2 className="text-xl font-bold">{lead.name}</h2>
                  <p className="text-muted">
                    {readablePhone(lead.phone)}, {dayAndTime(lead.createdAt)}
                  </p>
                </div>
                <LeadStatusPicker id={lead.id} status={lead.status} />
              </div>

              {lead.message && <p className="mt-4 max-w-[70ch] whitespace-pre-line">{lead.message}</p>}
              <dl className="mt-4 grid gap-x-5 gap-y-1 sm:grid-cols-[auto_1fr]">
                {facts
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-muted">{label}</dt>
                      <dd className="mb-2 sm:mb-0">{value}</dd>
                    </div>
                  ))}
              </dl>

              <div className="mt-5">
                <LeadContact
                  id={lead.id}
                  chat={whatsappLinkTo(lead.phone, hello)!}
                  phone={lead.phone}
                  isNew={lead.status === "NEW"}
                />
              </div>

              <details className="mt-4 border-t border-line pt-3" open={Boolean(lead.note)}>
                <summary className="link w-fit cursor-pointer py-1">Note for ourselves</summary>
                <div className="mt-3">
                  <SavedForm action={saveLeadNote} button="Save note" busy="Saving" done="Saved." look="btn-line">
                    <input type="hidden" name="id" value={lead.id} />
                    <textarea
                      name="note"
                      defaultValue={lead.note ?? ""}
                      rows={2}
                      maxLength={3000}
                      aria-label={`Note about ${lead.name}`}
                      className="input min-h-20!"
                    />
                  </SavedForm>
                </div>
                <form action={deleteLead} className="mt-3">
                  <input type="hidden" name="id" value={lead.id} />
                  <ConfirmSubmit
                    message={`Delete ${lead.name} for good? Their number and answers are gone after this.`}
                    className="link min-h-11 text-bad"
                  >
                    Delete this lead
                  </ConfirmSubmit>
                </form>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
