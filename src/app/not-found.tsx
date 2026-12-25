import type { Metadata } from "next";
import Link from "next/link";
import { SearchButton } from "@/components/site-search";
import { T } from "@/lib/i18n/language-context";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// A page torn out of the record book, with the places people usually want.
const places = [
  { label: "What we have built", href: "/portfolio" },
  { label: "Packages", href: "/pricing" },
  { label: "Start a project", href: "/start" },
  { label: "Your project and receipts", href: "/dashboard" },
  { label: "Contact", href: "/contact" },
];

const TORN =
  "polygon(0 0,100% 0,100% 95.4%,96.5% 97.2%,93.6% 95.9%,90% 98.3%,86.8% 96.4%,83% 97.6%,79.4% 95.2%,75.6% 97.9%,71.3% 96.6%,68% 98.8%,63.7% 96.1%,59.8% 97.4%,55.5% 95.5%,51.6% 98.1%,47.2% 96.8%,43.9% 99.2%,39.4% 96.7%,35.8% 98%,31.2% 95.8%,27.3% 97.7%,23.4% 96.2%,19.1% 98.9%,14.8% 96.9%,10.6% 98.2%,6.5% 95.6%,3.1% 97.5%,0 96%)";

export default function NotFound() {
  return (
    <section className="on-blaze" data-no-invite>
      <div className="wrap grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-10 pt-[clamp(2.25rem,1.25rem+3.5vw,4.5rem)] pb-[clamp(3rem,2rem+4vw,6rem)] lg:min-h-[40rem] lg:grid-cols-[1fr_30rem]">
        <div>
          <h1 className="display-xl max-w-[12ch]">
            <T>We can’t find that page</T>
          </h1>
          <p className="lead mt-5 max-w-[40ch]">
            <T>The link is old, or a letter in the address is wrong. One of these is probably what you wanted.</T>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-brand">
              <T>Go to the homepage</T>
            </Link>
            <SearchButton className="btn btn-line" />
          </div>
        </div>
        <div className="drop-shadow-[0_22px_26px_rgb(60_15_0/0.35)] lg:rotate-[1.6deg] rtl:lg:-rotate-[1.6deg]">
          <nav className="book on-book pt-[var(--row)] pb-[calc(var(--row)*1.6)]" style={{ clipPath: TORN }}>
            <ul>
              {places.map((place) => (
                <li key={place.href}>
                  <Link href={place.href} className="book-row underline-offset-4 hover:underline">
                    <span className="biro min-w-0 leading-[var(--row)]! whitespace-normal!">
                      <T>{place.label}</T>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
