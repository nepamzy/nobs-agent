"use server";

import type { TestimonialResult } from "@/components/testimonial-form";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { reviewClientId } from "@/lib/review-link";
import { saveTestimonial } from "@/lib/save-testimonial";

export async function submitReview(data: FormData): Promise<TestimonialResult> {
  const clientId = reviewClientId(String(data.get("token") ?? ""));
  const client = clientId ? await prisma.client.findUnique({ where: { id: clientId }, select: { id: true } }) : null;
  if (!client) return { ok: false, error: "This link does not work any more. Ask us for a new one." };
  if (!rateLimit(`review:${client.id}`, 3, 60 * 60_000).success) {
    return { ok: false, error: "We already have a few from you. Thank you." };
  }
  return saveTestimonial({ clientId: client.id, data });
}
