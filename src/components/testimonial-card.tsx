"use client";

import { submitDashboardTestimonial } from "@/app/dashboard/testimonial-actions";
import { TestimonialForm } from "@/components/testimonial-form";
import { useLanguage } from "@/lib/i18n/language-context";

/** Asks a client for a few words once their project is delivered. */
export function TestimonialCard({ projectId, projectTitle }: { projectId: string; projectTitle: string }) {
  const { tx } = useLanguage();
  return (
    <TestimonialForm action={submitDashboardTestimonial} fields={{ projectId }} className="on-lilac rounded-2xl p-5 sm:p-7">
      <h2 className="text-2xl font-bold">{tx("How was it to work with us?")}</h2>
      <p className="mt-1 max-w-[56ch] text-muted">
        {tx("{project} is delivered. Your words help the next person decide.", { project: projectTitle })}
      </p>
    </TestimonialForm>
  );
}
