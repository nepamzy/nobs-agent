import Link from "next/link";
import { sectors } from "@/lib/data/sectors";
import { T } from "@/lib/i18n/language-context";

export function HomeSectors() {
  return (
    <section className="on-lilac">
      <div className="wrap section">
        <h2 className="display-lg max-w-3xl">
          <T>What it does for your kind of business</T>
        </h2>
        <p className="lead mt-4 max-w-2xl">
          <T>Pick yours. You will see what the system does, how long it takes and what people ask us first.</T>
        </p>
        <ul className="mt-9 grid grid-cols-2 gap-x-5 border-t-2 border-fg sm:gap-x-10 lg:mt-14 lg:grid-cols-3">
          {sectors.map((sector) => (
            <li key={sector.slug} className="border-b border-line">
              <Link
                href={`/for/${sector.slug}`}
                className="flex min-h-[4.25rem] flex-col justify-center py-3 underline-offset-[0.2em] hover:[&>span:first-child]:underline sm:min-h-0 sm:py-5"
              >
                <span className="text-lg leading-snug font-bold decoration-2 sm:font-display sm:text-[1.625rem] sm:leading-tight sm:font-extrabold">
                  <T>{sector.name}</T>
                </span>
                <span className="mt-1.5 hidden text-muted sm:block">
                  <T>{sector.job}</T>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-lg">
          <T>Yours isn’t here?</T>{" "}
          <Link href="/start" className="link">
            <T>Tell us what you run</T>
          </Link>
        </p>
      </div>
    </section>
  );
}
