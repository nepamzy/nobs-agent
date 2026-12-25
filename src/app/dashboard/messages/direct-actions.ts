"use server";

import { notifyFlowmint } from "@/lib/flowmint";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { siteBase } from "@/lib/email-layout";
import { notifyAdminsPush } from "@/lib/push";
import { notifyStudio } from "@/lib/studio-email";
import { quarterOfAnHourAgo, tellClient } from "@/lib/tell-client";

const bodySchema = z
  .object({
    body: z.string().trim().max(3000),
    attachmentUrl: z.string().trim().url().optional().or(z.literal("")),
    attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((d) => d.body.length > 0 || !!d.attachmentUrl, {
    message: "Write something or add a file first.",
  });

// Client sends a message to "the studio" generally, recipientId stays
// null, any admin can see and answer it.
export async function sendDirectMessage(formData: FormData) {
  const session = await auth();
  if (!session || session.user.role !== "CLIENT") throw new Error("Not authorized.");

  const parsed = bodySchema.safeParse({
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  // Someone who writes five short messages in a row gives us one email, not five.
  const alreadyTold = await prisma.message.count({
    where: {
      senderId: session.user.id,
      recipientId: null,
      projectId: null,
      readAt: null,
      createdAt: { gt: quarterOfAnHourAgo() },
    },
  });

  await prisma.message.create({
    data: {
      senderId: session.user.id,
      recipientId: null,
      body: parsed.data.body || "(attachment)",
      attachmentUrl: parsed.data.attachmentUrl || null,
      attachmentName: parsed.data.attachmentName || null,
    },
  });

  notifyFlowmint("client_message_sent", {
    from: session.user.name ?? "a client",
    email: session.user.email ?? null,
    body: parsed.data.body || "(attachment)",
    attachmentUrl: parsed.data.attachmentUrl || null,
    attachmentName: parsed.data.attachmentName || null,
  });

  const { user } = session;
  const from = user.name ?? "a client";
  const page = `/admin/messages/${user.id}`;
  after(async () => {
    await notifyAdminsPush({
      title: `New message from ${from}`,
      body: (parsed.data.body || "Sent an attachment").slice(0, 100),
      url: page,
    });
    if (alreadyTold > 0) return;
    await notifyStudio({
      subject: `New message from ${from}`,
      message: parsed.data.body,
      rows: [["File", parsed.data.attachmentName]],
      link: { href: `${siteBase()}${page}`, label: "Read and answer" },
      replyTo: user.email ?? undefined,
    });
  });

  revalidatePath("/dashboard/messages");
  revalidatePath("/admin/messages");
  revalidatePath("/admin/inbox");
}

const adminReplySchema = z
  .object({
    clientUserId: z.string().min(1),
    body: z.string().trim().max(3000),
    attachmentUrl: z.string().trim().url().optional().or(z.literal("")),
    attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .refine((d) => d.body.length > 0 || !!d.attachmentUrl, {
    message: "Write something or add a file first.",
  });

/** We write to one client: it lands in their messages, and they hear about it. */
export async function sendAdminDirectReply(formData: FormData) {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Not authorized.");
  }

  const parsed = adminReplySchema.safeParse({
    clientUserId: formData.get("clientUserId"),
    body: formData.get("body") ?? "",
    attachmentUrl: formData.get("attachmentUrl") ?? "",
    attachmentName: formData.get("attachmentName") ?? "",
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { clientUserId, body, attachmentUrl, attachmentName } = parsed.data;
  const displayBody = body || "(attachment)";

  const client = await prisma.user.findUnique({ where: { id: clientUserId }, select: { id: true } });
  if (!client) throw new Error("Client not found.");

  await prisma.message.create({
    data: {
      senderId: session.user.id,
      recipientId: clientUserId,
      body: displayBody,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null,
    },
  });

  await tellClient(clientUserId, {
    title: "New message from NOBS AGENT",
    subject: "NOBS AGENT wrote to you",
    text: body || `We sent you a file: ${attachmentName || "open your messages to see it"}`,
    link: "/dashboard/messages",
    button: "Read and answer",
  });

  revalidatePath(`/admin/messages/${clientUserId}`);
  revalidatePath("/admin/messages");
  revalidatePath("/admin/inbox");
}
