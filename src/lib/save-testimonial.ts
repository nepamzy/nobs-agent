import "server-only";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import type { TestimonialResult } from "@/components/testimonial-form";
import { siteBase } from "@/lib/email-layout";
import { notifyFlowmint } from "@/lib/flowmint";
import { prisma } from "@/lib/prisma";
import { notifyStudio } from "@/lib/studio-email";

/** Keeps what a client wrote until we put it on the website, and tells us about it. */
export async function saveTestimonial({
  clientId,
  projectId,
  data,
}: {
  clientId: string;
  projectId?: string;
  data: FormData;
}): Promise<TestimonialResult> {
  const quote = String(data.get("quote") ?? "").trim();
  const rating = Number(data.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: "Choose how many stars." };
  if (quote.length < 10) return { ok: false, error: "Write a sentence or two." };
  if (quote.length > 1000) return { ok: false, error: "That is a little long. Keep it under 1,000 letters." };

  let name: string;
  try {
    const saved = await prisma.testimonial.create({
      data: { clientId, projectId, quote, rating, approved: false },
      select: { client: { select: { name: true } } },
    });
    name = saved.client.name;
  } catch (err) {
    console.error("[testimonial] could not save", err);
    return { ok: false, error: "It did not send. Check your internet and try again." };
  }

  after(() =>
    notifyStudio({
      subject: `${name} left a testimonial`,
      rows: [
        ["From", name],
        ["Stars", `${rating} of 5`],
      ],
      message: quote,
      link: { href: `${siteBase()}/admin/testimonials`, label: "Put it on the website" },
    }),
  );
  notifyFlowmint("testimonial_submitted", { projectId: projectId ?? null, clientName: name, rating, quote });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
