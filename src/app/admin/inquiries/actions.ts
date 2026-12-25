"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { buildInquiryReplyEmail } from "@/lib/inquiry-reply-email";
import { studioEmail } from "@/lib/studio-email";

export async function markInquiryHandled(formData: FormData) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Not authorized.");
  }

  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("Missing inquiry id.");

  await prisma.contactMessage.update({ where: { id }, data: { handled: true } });

  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/admin/inbox");
}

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

export async function postAdminInquiryReply(formData: FormData) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Not authorized.");
  }

  const parsed = replySchema.safeParse({
    contactMessageId: formData.get("contactMessageId"),
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { contactMessageId, attachmentUrl, attachmentName } = parsed.data;
  const body = parsed.data.body || "(attachment)";

  const inquiry = await prisma.contactMessage.findUnique({ where: { id: contactMessageId } });
  if (!inquiry) throw new Error("Inquiry not found.");

  // Most people write to us without an account, so the email is how they get
  // the answer. It goes first: if it fails, nothing is saved and we are told.
  if (process.env.BREVO_API_KEY) {
    const email = buildInquiryReplyEmail({
      name: inquiry.name,
      reply: body,
      attachment: attachmentUrl ? { url: attachmentUrl, name: attachmentName || "Attachment" } : null,
      originalMessage: inquiry.message,
    });
    await sendBrevoEmail({
      to: [{ email: inquiry.email, name: inquiry.name }],
      subject: email.subject,
      htmlContent: email.html,
      textContent: email.text,
      replyTo: studioEmail(),
    });
  }

  await prisma.contactMessage.update({
    where: { id: contactMessageId },
    data: {
      handled: true,
      replies: {
        create: {
          fromAdmin: true,
          body,
          attachmentUrl: attachmentUrl || null,
          attachmentName: attachmentName || null,
        },
      },
    },
  });

  // Sent from an account: the reply is on their dashboard as well.
  if (inquiry.userId) {
    await prisma.notification.create({
      data: {
        userId: inquiry.userId,
        title: "We answered your enquiry",
        body: body.length > 120 ? `${body.slice(0, 120)}...` : body,
        link: "/dashboard/inquiries",
      },
    });
  }

  revalidatePath(`/admin/inquiries/${contactMessageId}`);
  revalidatePath("/admin/inbox");
  revalidatePath("/dashboard/inquiries");
}
