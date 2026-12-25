"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import type { TestimonialResult } from "@/components/testimonial-form";
import { prisma } from "@/lib/prisma";
import { saveTestimonial } from "@/lib/save-testimonial";

export async function submitDashboardTestimonial(data: FormData): Promise<TestimonialResult> {
  const session = await auth();
  const projectId = String(data.get("projectId") ?? "");
  const project = session && projectId ? await prisma.project.findUnique({ where: { id: projectId } }) : null;
  if (!session || !project || project.clientUserId !== session.user.id) {
    return { ok: false, error: "Sign in again, then send it once more." };
  }
  const client = await prisma.client.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, name: session.user.name ?? "A client" },
    update: {},
  });
  const result = await saveTestimonial({ clientId: client.id, projectId, data });
  if (result.ok) revalidatePath("/dashboard");
  return result;
}
