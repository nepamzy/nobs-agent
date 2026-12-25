import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormPage } from "@/components/form-page";
import { getWaitlistStatus } from "@/lib/referral-partner-waitlist";

// The place in line changes, so it is looked up on every visit.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your place in line", robots: { index: false } };

export default async function WaitlistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const status = await getWaitlistStatus(id);
  if (!status) notFound();

  return status.promoted ? (
    <FormPage title={`You are in, ${status.name.split(" ")[0]}`} lead="A place opened up and your partner account is live.">
      <div className="on-paper grid justify-items-start gap-5 rounded-3xl p-6 sm:p-8">
        <p className="text-lg">Sign in with the email and password you chose when you signed up.</p>
        <Link href="/login?callbackUrl=/partner" className="btn btn-action">
          Sign in
        </Link>
      </div>
    </FormPage>
  ) : (
    <FormPage title="Your place in line" lead="A free place goes to whoever has waited longest.">
      <div className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="font-display text-7xl font-extrabold">{status.position}</p>
        <p className="mt-2 text-lg">
          You are number {status.position} of {status.totalWaiting} waiting. We email you when a place is yours. Your
          account is ready then, so there is nothing more to fill in.
        </p>
      </div>
    </FormPage>
  );
}
