import Link from "next/link";
import { HowItGoes } from "@/components/how-it-goes";
import { PackageIllustration } from "@/components/package-illustration";
import { PageHeader } from "@/components/page-header";
import { aiPackages, packageGroups } from "@/lib/data/packages";
import { T } from "@/lib/i18n/language-context";
import { packagesPicture, pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "What we build",
  description:
    "School portals, hospital systems, hotel and restaurant booking, online shops, company websites, custom web applications and AI assistants, built by NOBS AGENT in Kaduna, Nigeria.",
  path: "/services",
  picture: packagesPicture,
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        tone="brand"
        title={<T>What we build, and what keeps it running</T>}
        lead={<T>Websites, portals, booking systems, shops and AI, for the people who use them every day.</T>}
      />

      <div className="wrap pb-[clamp(1rem,2vw,2rem)]">
        {packageGroups.map((group) => (
          <section
            key={group.id}
            id={`${group.id}-detail`}
            className="grid gap-7 border-b border-line py-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:py-16"
          >
            <div>
              <h2 className="display-md">
                <T>{group.title}</T>
              </h2>
              <p className="lead mt-3 max-w-[40ch]">
                <T>{group.description}</T>
              </p>
              <p className="mt-4 max-w-[40ch] font-semibold">
                <T>{group.timeline}</T>
              </p>
            </div>
            <ul>
              {group.packages.map((pkg) => (
                <li key={pkg.slug} className="border-t border-line first:border-t-0">
                  <Link
                    href={pkg.sector ? `/for/${pkg.sector}` : `/pricing#${pkg.slug}`}
                    className="flex items-center gap-4 py-4 hover:[&_b]:underline sm:gap-6"
                  >
                    <PackageIllustration
                      name={pkg.name}
                      sizes="(min-width: 640px) 12rem, 8.5rem"
                      className="w-34! shrink-0 rounded-lg sm:w-48!"
                    />
                    <span>
                      <b className="block text-xl font-bold decoration-2 underline-offset-4">
                        <T>{pkg.name}</T>
                      </b>
                      <span className="mt-0.5 block text-muted">
                        <T>{pkg.line}</T>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="ai-detail" className="grid gap-7 py-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:py-16">
          <div>
            <h2 className="display-md">
              <T>AI Automation</T>
            </h2>
            <p className="lead mt-3 max-w-[40ch]">
              <T>Assistants that answer your customers, help your staff and do the routine work, with a person one step away.</T>
            </p>
          </div>
          <ul>
            {aiPackages.map((tier) => (
              <li key={tier.id} className="border-t border-line first:border-t-0">
                <Link href="/pricing#ai" className="block py-4 hover:[&_b]:underline">
                  <b className="block text-xl font-bold decoration-2 underline-offset-4">{tier.name}</b>
                  <span className="mt-0.5 block max-w-[62ch] text-muted">
                    <T>{tier.summary}</T>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="bg-tint">
        <HowItGoes />
      </div>
    </>
  );
}
