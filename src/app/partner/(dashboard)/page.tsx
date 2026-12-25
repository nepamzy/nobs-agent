import type { Metadata } from "next";
import { CheckCircle2, Download } from "lucide-react";
import { auth } from "@/auth";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { PayoutDetailsForm } from "@/components/payout-details-form";
import { siteBase } from "@/lib/email-layout";
import { getReferralWhatsAppChannelUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { getReferralProgramSettings } from "@/lib/referral-program-settings";
import { tierProgress } from "@/lib/referral-tier";

export const metadata: Metadata = { title: "Partner" };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;

const stages: Record<string, string> = {
  PENDING: "Signed up, has not paid yet",
  CONVERTED: "Paying client",
  DISQUALIFIED: "Does not count",
};

export default async function PartnerPage() {
  const session = await auth();
  const [partner, settings] = await Promise.all([
    prisma.referralPartner.findUnique({
      where: { userId: session!.user.id },
      include: {
        referrals: {
          include: {
            referredUser: {
              select: {
                name: true,
                bookings: { select: { id: true, status: true, agreedAmount: true, amountPaid: true } },
              },
            },
            commissions: true,
          },
          orderBy: { createdAt: "desc" },
        },
        // Earned on clients of the partners this partner brought in. Those
        // rows belong to the other partner, so `referrals` never has them.
        overrideCommissions: true,
        recruits: {
          include: {
            user: { select: { name: true } },
            referrals: { select: { id: true, referredUser: { select: { name: true } } } },
          },
        },
      },
    }),
    getReferralProgramSettings(),
  ]);

  if (!partner) {
    return (
      <p className="glass rounded-2xl p-6 text-muted">
        This account has no partner profile. Write to us and we will look into it.
      </p>
    );
  }

  const { inBonusTier, referralsUntilNextBonus: left } = tierProgress(partner.paidReferralCount);
  const commissions = [...partner.referrals.flatMap((r) => r.commissions), ...partner.overrideCommissions];
  const sum = (rows: { amount: number }[]) => rows.reduce((total, row) => total + row.amount, 0);
  const earned = sum(commissions);
  const paidOut = sum(commissions.filter((c) => c.paidOut));
  const recruitsOpen = settings.multiLevelReferralsEnabled;

  const numbers = [
    { label: "earned so far", value: naira(earned) },
    { label: "still to be paid to you", value: naira(earned - paidOut) },
    { label: "people signed up", value: partner.referrals.length },
    { label: "became paying clients", value: partner.referrals.filter((r) => r.status === "CONVERTED").length },
  ];

  return (
    <div className="grid gap-6">
      <h1 className="display-md">Hello, {session!.user.name?.trim().split(/\s+/)[0]}</h1>

      <section className="on-brand rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-bold">Your link</h2>
        <p className="mt-1 mb-4 max-w-[62ch] text-muted">
          You earn on every payment of a client who signs up through it.{" "}
          {inBonusTier
            ? "Your next one pays 20%."
            : `After ${left} more paying ${left === 1 ? "client" : "clients"}, your rate goes up to 20%.`}
        </p>
        <CopyLink link={`${siteBase()}/signup?ref=${partner.referralCode}`} label="Your link for clients" />
      </section>

      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {numbers.map((number) => (
          <li key={number.label} className="glass rounded-2xl p-5">
            <p className="text-2xl font-bold break-words tabular-nums sm:text-3xl">{number.value}</p>
            <p className="text-muted">{number.label}</p>
          </li>
        ))}
      </ul>

      <section className="glass rounded-2xl p-5 sm:p-7">
        <h2 className="mb-4 text-xl font-bold">People you brought</h2>
        {partner.referrals.length === 0 ? (
          <p className="text-muted">Nobody yet. Send your link to one person who runs a business.</p>
        ) : (
          <ul className="divide-y divide-line">
            {partner.referrals.map((referral) => {
              const { name, bookings } = referral.referredUser;
              const agreed = bookings.find((b) => b.status === "CONFIRMED" && b.agreedAmount);
              const own = sum(referral.commissions);
              const open = sum(referral.commissions.filter((c) => !c.paidOut));
              return (
                <li key={referral.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
                  <div>
                    <p className="text-lg font-bold">{name}</p>
                    <p className="text-muted">
                      {stages[referral.status]}
                      {referral.commissionRatePercent && `, you earn ${referral.commissionRatePercent}%`}
                    </p>
                    {agreed && (
                      <a
                        href={`/api/bookings/${agreed.id}/agreement`}
                        className="link inline-flex min-h-11 items-center gap-2"
                      >
                        <Download size={18} aria-hidden="true" />
                        Agreement
                      </a>
                    )}
                  </div>
                  <div className="sm:text-end">
                    <p className="text-lg font-bold tabular-nums">{naira(own)}</p>
                    <p className="text-muted">
                      {own === 0 ? "nothing earned yet" : open === 0 ? "paid out to you" : `${naira(open)} still to come`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="glass rounded-2xl p-5 sm:p-7">
        <h2 className="mb-2 text-xl font-bold">Where your money goes</h2>
        {partner.paystackSubaccountCode ? (
          <p className="flex items-start gap-2.5">
            <CheckCircle2 size={22} aria-hidden="true" className="shrink-0 text-good" />
            <span>
              Your 10% goes to the account of {partner.accountName} by itself. We send the extra of the 20% rate by
              hand.
            </span>
          </p>
        ) : (
          <>
            <p className="mb-5 max-w-[62ch] text-muted">
              Add your bank account once, and your 10% arrives by itself each time a client pays.
            </p>
            <PayoutDetailsForm />
          </>
        )}
      </section>

      {recruitsOpen && (
        <section className="glass rounded-2xl p-5 sm:p-7">
          <h2 className="mb-1 text-xl font-bold">Bring another partner</h2>
          <p className="mb-4 max-w-[62ch] text-muted">
            When someone becomes a partner through this link, you also earn 5% on the clients they bring at the basic
            rate. It stops there: you earn nothing on partners they bring in themselves.
          </p>
          <CopyLink link={`${siteBase()}/partner/signup?ref=${partner.referralCode}`} label="Your link for partners" />
          {partner.recruits.some((recruit) => recruit.referrals.length > 0) && (
            <ul className="mt-5 grid gap-3 border-t border-line pt-5">
              {partner.recruits
                .filter((recruit) => recruit.referrals.length > 0)
                .map((recruit) => (
                  <li key={recruit.id}>
                    <p className="font-bold">{recruit.user.name}</p>
                    <p className="text-muted">
                      brought {recruit.referrals.map((r) => r.referredUser.name).join(", ")}
                    </p>
                  </li>
                ))}
            </ul>
          )}
        </section>
      )}

      <div className="flex flex-wrap gap-x-7">
        <a href="/api/partner/agreement" className="link inline-flex min-h-11 items-center gap-2">
          <Download size={18} aria-hidden="true" />
          Your signed agreement
        </a>
        <a
          href={getReferralWhatsAppChannelUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="link inline-flex min-h-11 items-center gap-2"
        >
          <WhatsAppIcon size={18} />
          The partners’ WhatsApp channel
        </a>
      </div>
    </div>
  );
}
