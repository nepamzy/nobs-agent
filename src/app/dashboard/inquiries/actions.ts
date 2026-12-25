"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getSiteUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { notifyStudio } from "@/lib/studio-email";

const replySchema = z
  .object({
    contactMessageId: z.string().min(1),
    body: z.string().trim().max(3000),
    attachmentUrl: z.string().trim().url().optional().or(z.literal("")),
    attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((d) => d.body.length > 0 || !!d.attachmentUrl, {
    message: "Write something or add a file first.",
  });

export async function postClientInquiryReply(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const parsed = replySchema.safeParse({
    contactMessageId: formData.get("contactMessageId"),
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { contactMessageId, attachmentUrl, attachmentName } = parsed.data;
  const body = parsed.data.body || "(attachment)";

  // Ownership check: only the account that sent this inquiry can add to it.
  const inquiry = await prisma.contactMessage.findUnique({ where: { id: contactMessageId } });
  if (!inquiry || inquiry.userId !== session.user.id) {
    throw new Error("Not authorized.");
  }

  // It is waiting for us again, so it goes back to the top of our inbox.
  await prisma.contactMessage.update({
    where: { id: contactMessageId },
    data: {
      handled: false,
      replies: {
        create: {
          fromAdmin: false,
          body,
          attachmentUrl: attachmentUrl || null,
          attachmentName: attachmentName || null,
        },
      },
    },
  });

  await notifyStudio({
    subject: `${inquiry.name} answered on their enquiry`,
    message: body,
    rows: [["Attachment", attachmentUrl]],
    link: { href: `${getSiteUrl()}/admin/inquiries/${contactMessageId}`, label: "Answer" },
    replyTo: inquiry.email,
  });

  revalidatePath("/dashboard/inquiries");
  revalidatePath(`/admin/inquiries/${contactMessageId}`);
  revalidatePath("/admin/inbox");
}
