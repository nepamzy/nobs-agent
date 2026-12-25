import Link from "next/link";
import { CompanyNumbers } from "@/components/company-numbers";
import { FounderPhoto } from "@/components/founder-photo";
import type { Founder } from "@/lib/data/founder";
import { T } from "@/lib/i18n/language-context";

export function HomeTeam({ founder, clientCount }: { founder: Founder; clientCount: number }) {
  return (
    <section className="wrap section">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-20">
        <div className="lg:order-first">
          <h2 className="display-lg">
            <T>One person answers for your project</T>
          </h2>
          <div className="lead mt-5 max-w-[56ch] space-y-4">
            <p>
              <T>
                NOBS AGENT is a team that designs, builds and supports every system we deliver. Your project has one
                lead you can reach directly, with the whole team behind them.
              </T>
            </p>
            <p>
              <T>
                We are in Kaduna and work with clients anywhere. When something needs fixing, you are talking to the
                people who built it.
              </T>
            </p>
          </div>
          <div className="mt-9">
            <CompanyNumbers clientCount={clientCount} />
          </div>
          <p className="mt-8">
            <Link href="/about" className="link">
              <T>More about the company</T>
            </Link>
          </p>
        </div>

        <figure>
          <FounderPhoto url={founder.photoUrl} name={founder.name} />
          <figcaption className="mt-4">
            <span className="block text-lg font-bold">{founder.name}</span>
            <span className="text-muted">
              <T>Founder, CEO and Senior Developer (Full-stack)</T>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
