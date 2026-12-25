import type { Metadata } from "next";
import Link from "next/link";
import { FormPage } from "@/components/form-page";
import { PartnerSignupForm } from "@/components/partner-signup-form";
import { prisma } from "@/lib/prisma";
import { getReferralPartnerCapacity, getReferralPartnerCount } from "@/lib/referral-partner-capacity";
import { getReferralPartnerWaitlistCount } from "@/lib/referral-partner-waitlist";
import { getReferralProgramSettings } from "@/lib/referral-program-settings";

// Whether there is a free place changes by the minute.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Become a partner", robots: { index: false } };

export default async function PartnerSignupPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const [count, capacity, waiting, settings, inviter] = await Promise.all([
    getReferralPartnerCount(),
    getReferralPartnerCapacity(),
    getReferralPartnerWaitlistCount(),
    getReferralProgramSettings(),
    ref ? prisma.referralPartner.findUnique({ where: { referralCode: ref }, select: { suspended: true } }) : null,
  ]);
  // The link of an active partner always works, also while the form is closed.
  const invited = inviter?.suspended === false;

  if (!settings.directPartnerSignupEnabled && !invited) {
    return (
      <FormPage
        title="Partners join by application"
        lead="Bring us clients and earn on every payment they make. We read each application ourselves."
      >
        <div className="on-paper grid justify-items-start gap-5 rounded-3xl p-6 sm:p-8">
          <p className="text-lg">
            Look for the partner role on our careers page and apply there. If a partner sent you, ask them for their own
            link, which opens the form right here.
          </p>
          <Link href="/careers" className="btn btn-action">
            See the open roles
          </Link>
        </div>
      </FormPage>
    );
  }

  return (
    <FormPage
      title="Become a partner"
      lead="You get your own link. When someone signs up through it, you earn 10% of what they pay. Your 11th to 15th client pay you 20%, then the count starts again."
      intro={
        <>
          {inviter?.suspended && (
            <p className="mt-5 max-w-[44ch] font-semibold">
              The link that brought you here is no longer in use. You can still sign up without it.
            </p>
          )}
          {count >= capacity && (
            <p className="mt-5 max-w-[44ch] font-semibold">
              All {capacity} places are taken. Sign up to wait: you would be number {waiting + 1}, and the next free
              place goes to whoever has waited longest.
            </p>
          )}
        </>
      }
    >
      <PartnerSignupForm recruiterCode={ref} />
    </FormPage>
  );
}
