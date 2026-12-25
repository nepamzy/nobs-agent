"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { notifyStudio } from "@/lib/studio-email";

const messageSchema = z
  .object({
    token: z.string().min(1),
    body: z.string().trim().max(3000),
    attachmentUrl: z.string().trim().url().optional().or(z.literal("")),
    attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((d) => d.body.length > 0 || !!d.attachmentUrl, {
    message: "Write something or add a file first.",
  });

export async function postApplicantMessage(formData: FormData) {
  const parsed = messageSchema.safeParse({
    token: formData.get("token"),
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { token, attachmentUrl, attachmentName } = parsed.data;
  const body = parsed.data.body || "(attachment)";

  const { success: withinLimit } = rateLimit(`applicant-message:${token}`, 20, 60_000);
  if (!withinLimit) throw new Error("Too many messages, please slow down.");

  const application = await prisma.jobApplication.findUnique({
    where: { accessToken: token },
    include: { job: true },
  });
  if (!application) throw new Error("Not found.");

  await prisma.jobMessage.create({
    data: {
      applicationId: application.id,
      fromAdmin: false,
      body,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null,
      readByApplicant: true,
    },
  });

  await notifyStudio({
    subject: `New message from ${application.name} (${application.job.title})`,
    message: body,
    rows: [["Attachment", attachmentUrl]],
    link: { href: `${getSiteUrl()}/admin/careers/applications/${application.id}`, label: "Open the application" },
    replyTo: application.email,
  });

  revalidatePath(`/careers/status/${token}`);
}
