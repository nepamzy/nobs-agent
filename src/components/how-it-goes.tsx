import { PaymentParts } from "@/components/payment-parts";
import { T } from "@/lib/i18n/language-context";

const steps = [
  {
    title: "We talk",
    text: "A free call by video or phone, or we meet in person. You tell us how the business runs and what is giving you stress.",
  },
  {
    title: "You get a price and a date",
    text: "One fixed price and a timeline, in a written proposal. Nothing starts before you agree.",
  },
  {
    title: "We build, you watch",
    text: "Every week you see the work on a live preview and tell us what to change. Two rounds of changes are included.",
  },
  {
    title: "It goes live",
    text: "We show your staff how to use it, and fix anything that breaks for the next 30 days. After the last payment, all of it is yours.",
  },
];

// The four steps of a project and how it is paid for. The steps really do
// happen in this order, which is why they are numbered.
export function HowItGoes() {
  return (
    <section className="wrap section">
      <h2 className="display-lg max-w-3xl">
        <T>From the first call to launch day</T>
      </h2>

      <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="grid grid-cols-[3.25rem_1fr] border-t-2 border-fg pt-4 sm:block">
            <span aria-hidden="true" className="font-display text-[2.75rem] leading-none">
              {i + 1}
            </span>
            <div>
              <h3 className="mt-1.5 text-xl font-bold sm:mt-3">
                <T>{step.title}</T>
              </h3>
              <p className="mt-2 text-muted">
                <T>{step.text}</T>
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-14 lg:mt-16">
        <h3 className="text-xl font-bold">
          <T>You pay in three parts</T>
        </h3>
        <div className="mt-5">
          <PaymentParts />
        </div>
      </div>
    </section>
  );
}
