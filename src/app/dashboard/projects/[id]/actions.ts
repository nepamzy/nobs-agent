"use server";

import { notifyFlowmint } from "@/lib/flowmint";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getSiteUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { notifyAdminsPush, sendPushToUser } from "@/lib/push";
import { notifyStudio } from "@/lib/studio-email";

const commentSchema = z.object({
  projectId: z.string().min(1),
  body: z.string().trim().min(1).max(3000),
});

export async function postProjectComment(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const parsed = commentSchema.safeParse({
    projectId: formData.get("projectId"),
    body: formData.get("body"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { projectId, body } = parsed.data;

  // Clients write on their own projects, the team on every project.
  const isStaff = session.user.role === "ADMIN" || session.user.role === "STAFF";
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { title: true, clientUserId: true },
  });
  if (!project || (!isStaff && project.clientUserId !== session.user.id)) throw new Error("Not authorized.");

  await prisma.message.create({
    data: { senderId: session.user.id, projectId, body },
  });

  // The other side hears about it, so nobody has to keep looking.
  const from = session.user.name ?? "A client";
  const start = body.length > 120 ? `${body.slice(0, 120)}…` : body;
  if (!isStaff) {
    const page = `/admin/portfolio/${projectId}/edit#messages`;
    await notifyAdminsPush({ title: `${from} wrote about ${project.title}`, body: start, url: page });
    await notifyStudio({
      subject: `${from} wrote about ${project.title}`,
      message: body,
      rows: [["Project", project.title]],
      link: { href: `${getSiteUrl()}${page}`, label: "Open the project" },
      replyTo: session.user.email ?? undefined,
    });
  } else if (project.clientUserId) {
    const link = `/dashboard/projects/${projectId}`;
    const title = `New message about ${project.title}`;
    await prisma.notification.create({ data: { userId: project.clientUserId, title, body: start, link } });
    await sendPushToUser(project.clientUserId, { title, body: start, url: link });
  }
  notifyFlowmint("project_message_sent", {
    projectId,
    from: session.user.name ?? session.user.email ?? "unknown",
    role: session.user.role,
    body,
  });

  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath(`/admin/portfolio/${projectId}/edit`);
}

const fileSchema = z.object({
  projectId: z.string().min(1),
  url: z.string().trim().url(),
  fileName: z.string().trim().min(1).max(200),
});

export async function uploadClientFile(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const parsed = fileSchema.safeParse({
    projectId: formData.get("projectId"),
    url: formData.get("url"),
    fileName: formData.get("fileName"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { projectId, url, fileName } = parsed.data;

  const isStaff = session.user.role === "ADMIN" || session.user.role === "STAFF";
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || (!isStaff && project.clientUserId !== session.user.id)) throw new Error("Not authorized.");

  await prisma.projectFile.create({
    data: { projectId, url, fileName, uploadedByRole: session.user.role },
  });

  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath(`/admin/portfolio/${projectId}/edit`);
}
