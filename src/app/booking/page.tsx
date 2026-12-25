import Link from "next/link";
import { FormPage } from "@/components/form-page";
import { ReadyBookingForm } from "@/components/ready-booking-form";
import { TickList } from "@/components/tick-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Book a free call",
  description:
    "Thirty minutes with NOBS AGENT by video, by phone or in person in Kaduna. Tell us how your business runs and get a fixed price and a timeline in writing.",
  path: "/booking",
});

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ postSignup?: string; service?: string; notes?: string }>;
}) {
  const { postSignup, service, notes } = await searchParams;

  return (
    <FormPage
      tone="on-lilac"
      columns="lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
      title="Book a free call"
      lead={
        postSignup ? (
          <T>Your account is ready. Pick a time and tell us what you need.</T>
        ) : (
          <T>Thirty minutes by video, by phone, or in person in Kaduna.</T>
        )
      }
      intro={
        postSignup && (
          <Link href="/dashboard" className="link mt-4 inline-flex min-h-11 items-center">
            <T>Not now, open my page</T>
          </Link>
        )
      }
      below={
        <aside className="max-w-[44ch]">
          <h2 className="text-xl font-bold">
            <T>On the call</T>
          </h2>
          <TickList
            className="mt-4"
            items={[
              "You tell us how the business runs, and what costs you time or money",
              "We tell you what to build first, and what can wait",
              "You hear how long it takes and what we need from you",
            ]}
          />
          <p className="mt-6 text-muted">
            <T>After it you get one fixed price and a timeline in writing. Nothing starts before you agree.</T>
          </p>
          <h2 className="mt-9 text-xl font-bold">
            <T>Want to talk today?</T>
          </h2>
          <WhatsAppLink className="btn btn-line mt-4" message="Hello NOBS AGENT, I want to talk about a project.">
            <T>Message us on WhatsApp</T>
          </WhatsAppLink>
        </aside>
      }
    >
      <ReadyBookingForm service={service} notes={notes} />
    </FormPage>
  );
}
