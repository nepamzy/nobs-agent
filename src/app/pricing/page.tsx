import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PackageIllustration } from "@/components/package-illustration";
import { PackagePicker } from "@/components/package-picker";
import { PackageShelf } from "@/components/package-shelf";
import { PageHeader } from "@/components/page-header";
import { PaymentParts } from "@/components/payment-parts";
import { TickList } from "@/components/tick-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { aiPackages, getPackage, packageGroups } from "@/lib/data/packages";
import { sectors } from "@/lib/data/sectors";
import { T } from "@/lib/i18n/language-context";
import { packagesPicture, pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Packages",
  description:
    "What you get when NOBS AGENT builds your school portal, hotel booking system, restaurant site or online shop. One fixed price in writing after a free call.",
  path: "/pricing",
  picture: packagesPicture,
});

const choices = sectors.flatMap((sector) => {
  const pkg = getPackage(sector.service);
  if (!pkg) return [];
  return [
    {
      slug: sector.slug,
      run: sector.run,
      name: sector.name,
      timeline: sector.timeline,
      package: pkg.name,
      line: sector.job,
      system: pkg.system,
      ai: pkg.ai,
    },
  ];
});

export default function PackagesPage() {
  return (
    <>
      <PageHeader
        tone="lilac"
        title={<T>Pick what you run. See what you get.</T>}
        lead={
          <T>
            The price depends on your size and what you need, so it isn’t printed here. You get one fixed price in writing
            after a free call.
          </T>
        }
      >
        <PackagePicker choices={choices} />
      </PageHeader>

      <div className="section space-y-[clamp(3.5rem,2.5rem+4vw,6rem)]">
        {packageGroups.map((group) => (
          <PackageShelf key={group.id} group={group} />
        ))}
      </div>

      <section id="ai" className="on-brand">
        <div id="ai-automation" className="wrap section">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
            <div>
              <h2 className="display-lg">
                <T>AI made for your business alone</T>
              </h2>
              <p className="lead mt-4 max-w-[62ch]">
                <T>
                  Every package already has AI in it. These are for when you want more: answering customers on every
                  channel, helping your staff, or carrying out tasks in your systems with your approval.
                </T>
              </p>
            </div>
            <PackageIllustration name="AI Assistant" className="rounded-2xl" />
          </div>
          <ul className="mt-11 grid gap-x-12 gap-y-10 lg:grid-cols-3">
            {aiPackages.map((tier) => (
              <li key={tier.id} className="border-t-2 border-fg pt-5">
                <h3 className="font-display text-[1.75rem] leading-tight font-extrabold">{tier.name}</h3>
                <p className="mt-1.5 font-semibold">
                  <T>{tier.audience}</T>
                </p>
                <p className="mt-3 text-muted">
                  <T>{tier.summary}</T>
                </p>
                <details className="group mt-5 border-y border-line">
                  <summary className="flex min-h-13 list-none items-center justify-between gap-3 py-2 font-bold [&::-webkit-details-marker]:hidden">
                    <T>What’s included</T>
                    <ChevronDown size={20} aria-hidden="true" className="transition-transform group-open:rotate-180" />
                  </summary>
                  <TickList items={tier.inclusions} className="pt-1 pb-5 [&_svg]:text-accent" />
                </details>
                <WhatsAppLink
                  className="link mt-2 inline-flex min-h-11 items-center gap-2"
                  message="Hello NOBS AGENT, I want to know the price for this package: {package}."
                  values={{ package: tier.name }}
                >
                  <T>Ask for the price</T>
                </WhatsAppLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="wrap section grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-24">
        <section>
          <h2 className="display-md">
            <T>You pay in three parts</T>
          </h2>
          <div className="mt-7">
            <PaymentParts />
          </div>
          <p className="mt-6 max-w-[60ch] text-muted">
            <T>
              You pay from your own page on this site, in Naira through Paystack or in other currencies through Flutterwave.
              A receipt comes by email every time.
            </T>
          </p>
        </section>
        <section>
          <h2 className="display-md">
            <T>Need two of these together?</T>
          </h2>
          <p className="mt-4 text-lg text-muted">
            <T>
              A hotel that also wants a new logo, or a school that wants a portal and a public website: that is normal. Tell
              us all of it, and you get one price for the whole job.
            </T>
          </p>
          <Link href="/start" className="btn btn-line mt-6">
            <T>Plan it in four questions</T>
          </Link>
        </section>
      </div>
    </>
  );
}
