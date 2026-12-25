import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { deletePartnerAccount } from "@/app/admin/accounts/actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { JoinAccountForm } from "@/components/admin/join-account-form";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { SavedForm } from "@/components/saved-form";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { tierProgress } from "@/lib/referral-tier";
import { readablePhone, whatsappLinkTo } from "@/lib/whatsapp-link";
import {
  disqualifyReferral,
  markCommissionPaidOut,
  reinstateReferral,
  resendPartnerAgreement,
  togglePartnerSuspended,
} from "../actions";

export const metadata: Metadata = { title: "Partner" };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;

const stages = {
  PENDING: "has not paid yet",
  CONVERTED: "paying client",
  DISQUALIFIED: "does not count",
} as const;

export default async function PartnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const partner = await prisma.referralPartner.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, deletedAt: true } },
      referrals: {
        include: {
          referredUser: { select: { name: true, email: true, _count: { select: { bookings: true } } } },
          commissions: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
      },
      overrideCommissions: {
        orderBy: { createdAt: "desc" },
        include: {
          referral: {
            include: { partner: { include: { user: { select: { name: true } } } }, referredUser: { select: { name: true } } },
          },
        },
      },
      recruitedBy: { include: { user: { select: { name: true } } } },
      recruits: {
        include: { user: { select: { name: true } }, _count: { select: { referrals: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!partner) notFound();
  const { user } = partner;
  const first = user.name.trim().split(/\s+/)[0];

  const commissions = [
    ...partner.referrals.flatMap((referral) =>
      referral.commissions.map((c) => ({ ...c, from: referral.referredUser.name, extra: c.isBonusPortion ? "the extra 10%" : "" })),
    ),
    ...partner.overrideCommissions.map((c) => ({
      ...c,
      from: c.referral.referredUser.name,
      extra: `sent by ${c.referral.partner.user.name}`,
    })),
  ].sort((a, b) => Number(a.paidOut) - Number(b.paidOut) || b.createdAt.getTime() - a.createdAt.getTime());
  const sum = (rows: { amount: number }[]) => rows.reduce((total, row) => total + row.amount, 0);
  const { inBonusTier, referralsUntilNextBonus: left } = tierProgress(partner.paidReferralCount);

  const numbers = [
    { label: "to pay out", value: naira(sum(commissions.filter((c) => !c.paidOut))) },
    { label: "earned in all", value: naira(sum(commissions)) },
    { label: "booked a call", value: partner.referrals.filter((r) => r.referredUser._count.bookings > 0).length },
    { label: "became paying clients", value: partner.paidReferralCount },
  ];

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/partners" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All partners
        </Link>
        <h1 className="display-md">{user.name}</h1>
        <p className="text-muted">
          <a href={`mailto:${user.email}`} className="link break-all">
            {user.email}
          </a>
          , code {partner.referralCode}, partner since {shortDate(partner.createdAt)}
          {partner.recruitedBy && (
            <>
              , brought by{" "}
              <Link href={`/admin/partners/${partner.recruitedByPartnerId}`} className="link">
                {partner.recruitedBy.user.name}
              </Link>
            </>
          )}
        </p>
        {partner.suspended && <p className="mt-1 font-semibold text-bad">Paused</p>}
        {user.phone && (
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={whatsappLinkTo(user.phone, `Hello ${first}, this is NOBS AGENT.`) ?? `tel:${user.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-brand btn-sm"
            >
              <WhatsAppIcon size={18} />
              Message on WhatsApp
            </a>
            <a href={`tel:${user.phone}`} className="btn btn-line btn-sm">
              <Phone size={18} aria-hidden="true" />
              Call {readablePhone(user.phone)}
            </a>
          </div>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {numbers.map((number) => (
          <li key={number.label} className="glass rounded-2xl p-5">
            <p className="text-2xl font-bold break-words tabular-nums">{number.value}</p>
            <p className="text-muted">{number.label}</p>
          </li>
        ))}
      </ul>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">Commission</h2>
        <p className="mt-1 text-muted">
          {inBonusTier
            ? "The next client who pays earns them 20%."
            : `10% now, and 20% after ${left} more paying ${left === 1 ? "client" : "clients"}.`}
        </p>
        <p className="mt-3 whitespace-pre-line">
          <span className="text-muted">Bank account: </span>
          {partner.bankDetails || "not given yet"}
        </p>
        {commissions.length > 0 && (
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {commissions.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
                <span>
                  <span className="font-bold tabular-nums">{naira(c.amount)}</span>
                  <span className="text-muted">
                    {" "}
                    from {c.from}
                    {c.extra && `, ${c.extra}`}, {shortDate(c.createdAt)}
                  </span>
                </span>
                {c.paidOut ? (
                  <span className="font-semibold text-good">Paid out</span>
                ) : (
                  <form action={markCommissionPaidOut}>
                    <input type="hidden" name="commissionId" value={c.id} />
                    <input type="hidden" name="partnerId" value={partner.id} />
                    <button type="submit" className="btn btn-line btn-sm">
                      I paid this
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">People they sent ({partner.referrals.length})</h2>
        {partner.referrals.length === 0 && <p className="mt-2 text-muted">Nobody yet.</p>}
        <ul className="divide-y divide-line">
          {partner.referrals.map((referral) => (
            <li key={referral.id} className="py-4">
              <p className="font-bold">{referral.referredUser.name}</p>
              <p className="break-words text-muted">
                {referral.referredUser.email}, {stages[referral.status]}
                {referral.commissionRatePercent ? `, ${referral.commissionRatePercent}% for the partner` : ""}
              </p>
              {referral.status === "DISQUALIFIED" ? (
                <>
                  {referral.disqualifiedReason && <p className="text-bad">{referral.disqualifiedReason}</p>}
                  <form action={reinstateReferral}>
                    <input type="hidden" name="referralId" value={referral.id} />
                    <button type="submit" className="link min-h-11">
                      Count them again
                    </button>
                  </form>
                </>
              ) : (
                <details>
                  <summary className="link w-fit cursor-pointer py-2">Don’t count this person</summary>
                  <div className="mt-2">
                    <SavedForm
                      action={disqualifyReferral}
                      button="Stop counting them"
                      busy="Saving"
                      done="Saved."
                      look="btn-line"
                      ask={`${user.name} will not earn anything more from ${referral.referredUser.name}. Go on?`}
                    >
                      <input type="hidden" name="referralId" value={referral.id} />
                      <div>
                        <label htmlFor={`reason-${referral.id}`} className="field-label">
                          Why? Only our team sees this.
                        </label>
                        <input
                          id={`reason-${referral.id}`}
                          name="reason"
                          required
                          minLength={3}
                          maxLength={500}
                          className="input"
                        />
                      </div>
                    </SavedForm>
                  </div>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>

      {partner.recruits.length > 0 && (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">Partners they brought ({partner.recruits.length})</h2>
          <ul className="mt-2 divide-y divide-line">
            {partner.recruits.map((recruit) => (
              <li key={recruit.id} className="py-3">
                <Link href={`/admin/partners/${recruit.id}`} className="link">
                  {recruit.user.name}
                </Link>
                <span className="text-muted">, sent {recruit._count.referrals}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!user.deletedAt && (
        <details className="px-1">
          <summary className="link w-fit cursor-pointer py-2">Agreement, pause or delete</summary>
          <div className="mt-3 grid gap-8">
            <SavedForm
              action={resendPartnerAgreement}
              button="Email the agreement again"
              busy="Sending"
              done="Sent."
              look="btn-line"
            >
              <input type="hidden" name="id" value={partner.id} />
            </SavedForm>
            <SavedForm
              action={togglePartnerSuspended}
              button={partner.suspended ? "Let them continue" : "Pause this partner"}
              busy="Saving"
              done="Saved."
              look="btn-line"
              ask={
                partner.suspended
                  ? undefined
                  : `Pause ${user.name}? Their place goes to the next person who is waiting. They are not told by email.`
              }
            >
              <input type="hidden" name="id" value={partner.id} />
              <input type="hidden" name="suspended" value={String(partner.suspended)} />
            </SavedForm>
            <JoinAccountForm userId={user.id} />
            <form action={deletePartnerAccount}>
              <input type="hidden" name="userId" value={user.id} />
              <ConfirmSubmit
                message={`Delete ${user.name}'s account? What they earned stays on file, and you can bring the account back from "Deleted".`}
                className="btn btn-line btn-sm text-bad"
              >
                Delete {first}
              </ConfirmSubmit>
            </form>
          </div>
        </details>
      )}
    </div>
  );
}
