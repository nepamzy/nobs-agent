import { T } from "@/lib/i18n/language-context";

/** What a client wrote about us, read back to them in their account. */
export function TestimonialThanks({ quote, approved }: { quote: string; approved: boolean }) {
  return (
    <section className="on-lilac rounded-2xl p-5 sm:p-7">
      <h2 className="text-2xl font-bold">
        <T>Thank you for your words</T>
      </h2>
      <blockquote dir="auto" className="mt-2 max-w-[62ch]">
        “{quote}”
      </blockquote>
      <p className="mt-2 text-muted">
        {approved ? (
          <T>They are on our testimonials page.</T>
        ) : (
          <T>We read them, and then they go on the testimonials page.</T>
        )}
      </p>
    </section>
  );
}
