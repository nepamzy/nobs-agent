import Link from "next/link";
import { AskForm } from "@/components/ask-form";
import { T } from "@/lib/i18n/language-context";

// The last thing on the public pages: leave a number, or plan it yourself.
export function AskSection({ example }: { example?: string }) {
  return (
    <section className="on-blaze">
      <div className="wrap section grid gap-9 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="display-lg">
            <T>Leave your WhatsApp number</T>
          </h2>
          <p className="lead mt-4 max-w-[42ch]">
            <T>Tell us what you run. We message you within one business day, and you don’t need an account.</T>
          </p>
          <p className="mt-6 max-w-[42ch]">
            <T>Not sure what to ask for?</T>{" "}
            <Link href="/start" className="link">
              <T>Answer four questions and get a plan</T>
            </Link>
          </p>
        </div>
        <AskForm example={example} />
      </div>
    </section>
  );
}
