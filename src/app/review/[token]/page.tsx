import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormPage } from "@/components/form-page";
import { TestimonialForm } from "@/components/testimonial-form";
import { T } from "@/lib/i18n/language-context";
import { prisma } from "@/lib/prisma";
import { personName } from "@/lib/quotes";
import { reviewClientId } from "@/lib/review-link";
import { submitReview } from "./actions";

export const metadata: Metadata = { title: "How was it to work with us?", robots: { index: false } };

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const clientId = reviewClientId(token);
  const client = clientId
    ? await prisma.client.findUnique({ where: { id: clientId }, select: { name: true, organization: true } })
    : null;
  if (!client) notFound();
  const who = [client.name, client.organization].filter((part) => part !== null).map(personName).join(", ");

  return (
    <FormPage
      tone="on-lilac"
      title="How was it to work with us?"
      lead={<T>One or two honest sentences help the next person decide.</T>}
    >
      <TestimonialForm action={submitReview} fields={{ token }} className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="text-muted">
          <T>It shows on our website under this name:</T>{" "}
          <span className="font-semibold text-fg">{who}</span>
        </p>
      </TestimonialForm>
    </FormPage>
  );
}
