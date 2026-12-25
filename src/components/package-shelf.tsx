import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PackageIllustration } from "@/components/package-illustration";
import { TickList } from "@/components/tick-list";
import { WhatsAppLink } from "@/components/whatsapp-link";
import type { PublicPackage, PublicPackageGroup } from "@/lib/data/packages";
import { T } from "@/lib/i18n/language-context";

/** The poster opens the page for that business, or the planner with this package already chosen. */
function PackageLink({ pkg, children }: { pkg: PublicPackage; children: React.ReactNode }) {
  return (
    <Link href={pkg.sector ? `/for/${pkg.sector}` : `/start?package=${pkg.slug}`} aria-labelledby={`${pkg.slug}-name`} className="block">
      {children}
    </Link>
  );
}

/** One group of packages. A row to swipe on phones, a grid on bigger screens. */
export function PackageShelf({ group }: { group: PublicPackageGroup }) {
  return (
    <section id={group.id} className="scroll-mt-24">
      <div className="wrap">
        <h2 className="display-md">
          <T>{group.title}</T>
        </h2>
        <p className="lead mt-2">
          <T>{group.description}</T>
        </p>
      </div>
      <ul className="scrollbar-none mt-7 flex snap-x snap-mandatory scroll-px-[clamp(1.125rem,4vw,2.25rem)] items-start gap-5 overflow-x-auto px-[clamp(1.125rem,4vw,2.25rem)] sm:mx-auto sm:grid sm:max-w-[80rem] sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 sm:overflow-visible lg:gap-y-16">
        {group.packages.map((pkg, i) => {
          // An odd number of packages: the first one gets the full width.
          const wide = i === 0 && group.packages.length % 2 === 1;
          return (
            <li
              key={pkg.slug}
              id={pkg.slug}
              className={`w-[86vw] shrink-0 scroll-mt-28 snap-start sm:w-auto ${
                wide ? "sm:col-span-2 lg:grid lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-12" : ""
              }`}
            >
              <PackageLink pkg={pkg}>
                <PackageIllustration
                  name={pkg.name}
                  sizes={wide ? "(min-width: 1024px) 46rem, (min-width: 640px) 92vw, 86vw" : undefined}
                  className="rounded-2xl"
                />
              </PackageLink>
              <div>
                <h3 id={`${pkg.slug}-name`} className={`mt-4 text-xl font-bold ${wide ? "lg:mt-0 lg:font-display lg:text-[2.375rem] lg:leading-[1.1]" : ""}`}>
                  <T>{pkg.name}</T>
                </h3>
                <p className={`mt-1 text-muted ${wide ? "lg:mt-3 lg:text-lg" : ""}`}>
                  <T>{pkg.line}</T>
                </p>
                <details className="group mt-3 border-y border-line lg:mt-4">
                  <summary className="flex min-h-13 list-none items-center justify-between gap-3 py-2 font-bold [&::-webkit-details-marker]:hidden">
                    <T>What’s included</T>
                    <ChevronDown size={20} aria-hidden="true" className="transition-transform group-open:rotate-180" />
                  </summary>
                  <TickList items={pkg.system} className="pt-1" />
                  <p className="mt-5 mb-2.5 font-bold">
                    <T>The AI that comes with it</T>
                  </p>
                  <TickList items={pkg.ai} className="pb-5" />
                </details>
                <WhatsAppLink
                  className="link mt-2 inline-flex min-h-11 items-center gap-2"
                  message="Hello NOBS AGENT, I want to know the price for this package: {package}."
                  values={{ package: pkg.name }}
                >
                  <T>Ask for the price</T>
                </WhatsAppLink>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
