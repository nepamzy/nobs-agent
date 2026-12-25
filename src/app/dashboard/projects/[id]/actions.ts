"use server";

import { notifyFlowmint } from "@/lib/flowmint";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { auth } from "@/auth";
import { siteBase } from "@/lib/email-layout";
import { prisma } from "@/lib/prisma";
import { notifyAdminsPush } from "@/lib/push";
import { notifyStudio } from "@/lib/studio-email";
import { quarterOfAnHourAgo, tellClient } from "@/lib/tell-client";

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

  const { user } = session;
  const alreadyTold = await prisma.message.count({
    where: { senderId: user.id, projectId, readAt: null, createdAt: { gt: quarterOfAnHourAgo() } },
  });
  await prisma.message.create({
    data: { senderId: user.id, projectId, body },
  });

  // The other side hears about it, so nobody has to keep looking.
  if (!isStaff) {
    const page = `/admin/portfolio/${projectId}/edit#messages`;
    const subject = `${user.name ?? "A client"} wrote about ${project.title}`;
    after(async () => {
      await notifyAdminsPush({ title: subject, body: body.slice(0, 120), url: page });
      if (alreadyTold > 0) return;
      await notifyStudio({
        subject,
        message: body,
        rows: [["Project", project.title]],
        link: { href: `${siteBase()}${page}`, label: "Open the project" },
        replyTo: user.email ?? undefined,
      });
    });
  } else if (project.clientUserId) {
    await tellClient(project.clientUserId, {
      title: `New message about ${project.title}`,
      subject: `NOBS AGENT wrote about ${project.title}`,
      text: body,
      link: `/dashboard/projects/${projectId}`,
      button: "Read and answer",
    });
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

  const { user } = session;
  const alreadyTold = await prisma.projectFile.count({
    where: { projectId, uploadedByRole: user.role, createdAt: { gt: quarterOfAnHourAgo() } },
  });
  await prisma.projectFile.create({
    data: { projectId, url, fileName, uploadedByRole: user.role },
  });

  if (!isStaff && alreadyTold === 0) {
    after(() =>
      notifyStudio({
        subject: `${user.name ?? "A client"} added a file to ${project.title}`,
        rows: [
          ["Project", project.title],
          ["File", fileName],
        ],
        link: { href: `${siteBase()}/admin/portfolio/${projectId}/edit`, label: "Open the project" },
        replyTo: user.email ?? undefined,
      }),
    );
  }

  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath(`/admin/portfolio/${projectId}/edit`);
}
