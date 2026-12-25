"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { letter } from "@/lib/letter";
import { getSiteUrl } from "@/lib/env";

async function requireAdmin() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Not authorized.");
  }
  return session;
}

const replySchema = z
  .object({
    applicationId: z.string().min(1),
    body: z.string().trim().max(3000),
    attachmentUrl: z.string().trim().url().optional().or(z.literal("")),
    attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((d) => d.body.length > 0 || !!d.attachmentUrl, {
    message: "Write something or add a file first.",
  });

export async function postAdminReply(formData: FormData) {
  await requireAdmin();

  const parsed = replySchema.safeParse({
    applicationId: formData.get("applicationId"),
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { applicationId, attachmentUrl, attachmentName } = parsed.data;
  const body = parsed.data.body || "(attachment)";

  const application = await prisma.jobApplication.findUnique({
    where: { id: applicationId },
    include: { job: true },
  });
  if (!application) throw new Error("Application not found.");

  const statusUrl = `${getSiteUrl()}/careers/status/${application.accessToken}`;

  // The email tells them there is an answer, so if it fails nothing is saved.
  if (process.env.BREVO_API_KEY) {
    await sendBrevoEmail({
      to: [{ email: application.email, name: application.name }],
      ...letter({
        subject: `About your application: ${application.job.title}`,
        title: "We answered your application",
        name: application.name,
        parts: [body, { button: "Read and answer", href: statusUrl }],
        footerNote: `You are getting this because you applied for ${application.job.title} on our website.`,
      }),
    });
  }

  await prisma.jobMessage.create({
    data: {
      applicationId,
      fromAdmin: true,
      body,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null,
      readByAdmin: true,
    },
  });

  revalidatePath("/admin/careers", "layout");
  revalidatePath("/admin/inbox");
}

const statusSchema = z.object({
  applicationId: z.string().min(1),
  status: z.enum(["RECEIVED", "IN_REVIEW", "INTERVIEWING", "REJECTED", "HIRED"]),
});

export async function updateApplicationStatus(formData: FormData) {
  await requireAdmin();

  const parsed = statusSchema.safeParse({
    applicationId: formData.get("applicationId"),
    status: formData.get("status"),
  });
  if (!parsed.success) throw new Error("Invalid input.");

  await prisma.jobApplication.update({
    where: { id: parsed.data.applicationId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/admin/careers", "layout");
}
