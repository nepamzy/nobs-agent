import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { FormPage } from "@/components/form-page";
import { PartnerPolicyForm } from "@/components/partner-policy-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "How you keep your place", robots: { index: false } };

export default async function PartnerPolicyPage() {
  const session = await auth();
  if (session?.user.role !== "REFERRER") redirect("/login?callbackUrl=/partner/policy");

  const partner = await prisma.referralPartner.findUnique({
    where: { userId: session.user.id },
    select: { inactivityPolicyAckAt: true },
  });
  if (partner?.inactivityPolicyAckAt) redirect("/partner");

  return (
    <FormPage title="How you keep your place" lead="There is a fixed number of partners, so an unused place goes to the next person.">
      <div className="on-paper grid gap-4 rounded-3xl p-5 sm:p-7">
        <p>
          <strong>Two full months without a paying client:</strong> we write to you that one month is left.
        </p>
        <p>
          <strong>A third month without one:</strong> your place goes to the next person waiting. We do not write again
          before that.
        </p>
        <p>
          <strong>One paying client</strong> in any month starts the count again from zero. What you have earned by then
          stays yours either way.
        </p>
        <PartnerPolicyForm />
      </div>
    </FormPage>
  );
}
