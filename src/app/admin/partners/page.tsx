import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SavedForm } from "@/components/saved-form";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { listWaitlistEntries } from "@/lib/referral-partner-waitlist";
import { getReferralProgramSettings } from "@/lib/referral-program-settings";
import { readablePhone } from "@/lib/whatsapp-link";
import { updateReferralProgramSettingsAction } from "./actions";

export const metadata: Metadata = { title: "Partners" };

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

export default async function PartnersPage() {
  const [partners, settings, waiting] = await Promise.all([
    prisma.referralPartner.findMany({
      where: { user: { deletedAt: null } },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        referrals: { select: { status: true, referredUser: { select: { _count: { select: { bookings: true } } } } } },
      },
    }),
    getReferralProgramSettings(),
    listWaitlistEntries(),
  ]);

  return (
    <div className="grid max-w-3xl gap-8">
      <div>
        <h1 className="display-md">Partners</h1>
        <p className="mt-2 max-w-[62ch] text-muted">
          People who send you clients and earn a commission when those clients pay.
        </p>
      </div>

      {partners.length === 0 ? (
        <p className="text-muted">No partners yet. They apply through the job on the Careers page.</p>
      ) : (
        <ul className="glass divide-y divide-line rounded-2xl">
          {partners.map((partner) => {
            const booked = partner.referrals.filter((r) => r.referredUser._count.bookings > 0).length;
            const paid = partner.referrals.filter((r) => r.status === "CONVERTED").length;
            const quiet = partner.consecutiveInactiveMonths;
            return (
              <li key={partner.id}>
                <Link href={`/admin/partners/${partner.id}`} className="group flex items-center gap-4 px-5 py-4 sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:underline">{partner.user.name}</span>
                    <span className="block text-muted">
                      {partner.referrals.length === 0
                        ? "Sent nobody yet"
                        : `Sent ${people(partner.referrals.length)}, ${booked} booked, ${paid} paid`}
                    </span>
                    {partner.suspended ? (
                      <span className="block font-semibold text-bad">Paused</span>
                    ) : (
                      quiet > 0 && (
                        <span className="block font-semibold text-warn">
                          {quiet} {quiet === 1 ? "month" : "months"} without a paying client. After 3 their account pauses.
                        </span>
                      )
                    )}
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <section>
        <h2 className="text-xl font-bold">Waiting for a place ({waiting.length})</h2>
        <p className="mt-1 max-w-[62ch] text-muted">
          When a place opens up, the first one here gets it and an email. You don’t have to do anything.
        </p>
        {waiting.length > 0 && (
          <ol className="glass mt-4 divide-y divide-line rounded-2xl">
            {waiting.map((entry) => (
              <li key={entry.id} className="px-5 py-4 sm:px-6">
                <p className="font-bold">
                  {entry.position}. {entry.name}
                </p>
                <p className="break-words text-muted">
                  {entry.email}, {readablePhone(entry.phone)}, since {shortDate(entry.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <details className="glass rounded-2xl p-5 sm:p-6">
        <summary className="cursor-pointer text-xl font-bold">Settings</summary>
        <div className="mt-5">
          <SavedForm action={updateReferralProgramSettingsAction} button="Save settings" busy="Saving" done="Saved.">
            <div>
              <label htmlFor="partner-places" className="field-label">
                How many partners can there be?
              </label>
              <input
                id="partner-places"
                name="partnerCapacity"
                type="number"
                min={0}
                max={100000}
                required
                defaultValue={settings.partnerCapacity}
                className="input max-w-40"
              />
            </div>
            {[
              {
                name: "directPartnerSignupEnabled",
                on: settings.directPartnerSignupEnabled,
                label: "Anyone can sign up on the partner page",
                text: "When this is off, people need the link of a partner to sign up.",
              },
              {
                name: "multiLevelReferralsEnabled",
                on: settings.multiLevelReferralsEnabled,
                label: "Partners can bring other partners",
                text: "They then earn 5% on what those partners earn us, while the usual 10% applies.",
              },
            ].map((option) => (
              <label key={option.name} className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name={option.name}
                  defaultChecked={option.on}
                  className="mt-1 h-5 w-5 shrink-0 accent-accent"
                />
                <span>
                  <span className="block font-semibold">{option.label}</span>
                  <span className="block text-muted">{option.text}</span>
                </span>
              </label>
            ))}
          </SavedForm>
        </div>
      </details>
    </div>
  );
}
