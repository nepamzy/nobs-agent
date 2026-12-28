"use server";

import { SHOWN_ORDER } from "@/lib/data/projects";
import type { ProjectStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import type { Saved } from "@/app/admin/bookings/actions";
import { sendBrevoEmail } from "@/lib/brevo";
import { PROJECT_STEPS } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { projectNews } from "@/lib/project-email";
import { sendPushToUser } from "@/lib/push";
import { refreshSite } from "@/lib/refresh-site";
import { tellClient } from "@/lib/tell-client";
import { uniqueSlug } from "@/lib/unique-slug";

const SIGN_IN = "Sign in again as an admin, then save once more.";

async function staff() {
  const session = await auth();
  return session && (session.user.role === "ADMIN" || session.user.role === "STAFF") ? session : null;
}

async function requireStaff() {
  const session = await staff();
  if (!session) throw new Error("Not authorized.");
  return session;
}

const projectPage = (id: string) => `/admin/portfolio/${id}/edit`;
const freeAddress = (title: string) =>
  uniqueSlug(title, (slug) => prisma.project.findUnique({ where: { slug }, select: { id: true } }));

// ---------- What is on the website ----------

const text = z.string().trim();
const orNothing = text.transform((value) => value || null);

/** An address typed the way people say it, "example.com", with the https added. */
const address = (problem: string) =>
  text
    .transform((value) => (value && !/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? `https://${value}` : value))
    .refine((value) => !value || (URL.canParse(value) && /^https?:$/.test(new URL(value).protocol) && new URL(value).hostname.includes(".")), problem)
    .transform((value) => value || null);

// Nothing is required, so that a project can be saved half done and finished
// later. Without a name it is "Untitled project".
const projectSchema = z.object({
  title: text.max(200, "The name is too long.").transform((title) => title || "Untitled project"),
  summary: text,
  industry: text,
  problem: text,
  solution: text,
  results: text,
  constraints: orNothing,
  architecture: orNothing,
  keyEngineeringDecisions: orNothing,
  security: orNothing,
  performance: orNothing,
  coverImage: text,
  liveUrl: address("The address of the website does not look right. Write it like example.com."),
  githubUrl: address("The GitHub address does not look right. Write it like github.com/name/project."),
  technologies: text.transform((list) => list.split(",").map((one) => one.trim()).filter(Boolean)),
  durationWeeks: text
    .transform((weeks) => (weeks ? Number(weeks) : null))
    .refine((weeks) => weeks === null || (Number.isInteger(weeks) && weeks > 0 && weeks < 1000), "Write the weeks as a whole number, like 4."),
  clientName: text,
  // Where it goes in the list. Empty leaves it where it is.
  place: z.enum(["", "top", "before", "after"]).default(""),
  nextTo: text.default(""),
});

/** The fields of the form as the database wants them, or what is wrong with them. */
async function readForm(data: FormData) {
  const parsed = projectSchema.safeParse(Object.fromEntries(data.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { clientName, place, nextTo, ...fields } = parsed.data;
  if ((place === "before" || place === "after") && !nextTo) return { error: "Choose which project it goes next to." };
  return {
    spot: { place, nextTo },
    fields: {
      ...fields,
      gallery: data.getAll("gallery").map(String).filter(Boolean),
      nda: data.get("nda") === "on",
      ownedByNobs: data.get("ownedByNobs") === "on",
      clientId: clientName ? await clientCalled(clientName) : null,
    },
  };
}

/** Moves a project to the top, or next to another one, and renumbers the list. */
async function moveProject(id: string, { place, nextTo }: { place: string; nextTo: string }) {
  if (!place) return;
  const all = await prisma.project.findMany({ orderBy: SHOWN_ORDER, select: { id: true, order: true } });
  const ids = all.map((one) => one.id).filter((one) => one !== id);
  // A neighbour deleted in the meantime leaves the project at the top.
  const beside = place === "top" ? -1 : ids.indexOf(nextTo);
  ids.splice(beside === -1 ? 0 : beside + (place === "after" ? 1 : 0), 0, id);
  const before = new Map(all.map((one) => [one.id, one.order]));
  await prisma.$transaction(
    ids.flatMap((one, i) =>
      before.get(one) === i + 1 ? [] : [prisma.project.update({ where: { id: one }, data: { order: i + 1 } })],
    ),
  );
}

/** The client with this name, added to the list when they are new. */
async function clientCalled(name: string): Promise<string> {
  const known = await prisma.client.findFirst({ where: { name: { equals: name, mode: "insensitive" } }, select: { id: true } });
  return known?.id ?? (await prisma.client.create({ data: { name }, select: { id: true } })).id;
}

export async function createProject(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  const { fields, spot, error } = await readForm(data);
  if (!fields) return { ok: false, error };

  const project = await prisma.project.create({
    data: { ...fields, slug: await freeAddress(fields.title), hidden: data.get("show") !== "on" },
  });
  await moveProject(project.id, spot);
  refreshSite();
  redirect(projectPage(project.id));
}

export async function updateProject(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  const id = String(data.get("id"));
  const { fields, spot, error } = await readForm(data);
  if (!fields) return { ok: false, error };

  // The address stays when a project is renamed, so shared links keep working.
  // Only a project that never had a name gets a new one.
  const now = await prisma.project.findUnique({ where: { id }, select: { title: true } });
  if (!now) return { ok: false, error: "This project was deleted." };
  const named = now.title === "Untitled project" && fields.title !== now.title;
  await prisma.project.update({
    where: { id },
    data: { ...fields, ...(named ? { slug: await freeAddress(fields.title) } : {}) },
  });
  await moveProject(id, spot);
  refreshSite();
  return { ok: true };
}

export async function deleteProject(data: FormData) {
  await requireStaff();
  const id = String(data.get("id"));
  await prisma.$transaction([
    prisma.notification.deleteMany({ where: { link: `/dashboard/projects/${id}` } }),
    prisma.project.delete({ where: { id } }),
  ]);
  refreshSite();
  redirect("/admin/portfolio");
}

export async function toggleHidden(data: FormData) {
  await requireStaff();
  await prisma.project.update({
    where: { id: String(data.get("id")) },
    data: { hidden: data.get("hidden") !== "true" },
  });
  refreshSite();
}

// ---------- What the client follows in their account ----------

/** Opens a project for a client. It is not on the website, only in their account. */
export async function startProject(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  const title = String(data.get("title") ?? "").trim().slice(0, 200);
  if (title.length < 2) return { ok: false, error: "Give the project a name first." };
  const client = await prisma.user.findFirst({
    where: { id: String(data.get("clientUserId")), role: "CLIENT", deletedAt: null },
    select: { id: true },
  });
  if (!client) return { ok: false, error: "This client has no account any more." };

  const project = await prisma.project.create({
    data: {
      title,
      slug: await freeAddress(title),
      summary: "",
      problem: "",
      solution: "",
      results: "",
      industry: "",
      coverImage: "",
      hidden: true,
      clientUserId: client.id,
      status: "IN_PROGRESS",
    },
  });
  revalidatePath("/admin", "layout");
  redirect(projectPage(project.id));
}

const progressSchema = z.object({
  id: text.min(1),
  clientUserId: text,
  status: z.enum(PROJECT_STEPS.map((step) => step.status) as [ProjectStatus, ...ProjectStatus[]]),
  percent: z.coerce.number().int().min(0).max(100),
  steps: z.array(z.object({ title: text.min(1).max(150), completed: z.boolean() })).max(30),
});

/** Whose project it is, where it stands, and the news about that. */
export async function saveProgress(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  let steps: unknown;
  try {
    steps = JSON.parse(String(data.get("steps") ?? "[]"));
  } catch {
    steps = null;
  }
  const parsed = progressSchema.safeParse({ ...Object.fromEntries(data.entries()), steps });
  if (!parsed.success) return { ok: false, error: "Something in this form is not right. Load the page again." };
  const { id, status, percent, ...form } = parsed.data;

  const [before, client] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: { milestones: true, progress: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    form.clientUserId
      ? prisma.user.findFirst({
          where: { id: form.clientUserId, role: "CLIENT", deletedAt: null },
          select: { id: true, name: true, email: true },
        })
      : null,
  ]);
  if (!before) return { ok: false, error: "This project was deleted." };
  if (form.clientUserId && !client) return { ok: false, error: "This client has no account any more. Choose another one." };

  await prisma.$transaction([
    prisma.project.update({ where: { id }, data: { clientUserId: client?.id ?? null, status } }),
    prisma.milestone.deleteMany({ where: { projectId: id } }),
    prisma.milestone.createMany({ data: form.steps.map((step, order) => ({ ...step, order, projectId: id })) }),
    ...(percent === (before.progress[0]?.percentage ?? 0)
      ? []
      : [prisma.projectProgress.create({ data: { projectId: id, percentage: percent } })]),
  ]);
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");

  if (!client || data.get("tell") !== "on") return { ok: true };

  const already = new Set(before.milestones.filter((step) => step.completed).map((step) => step.title));
  const news = projectNews({
    id,
    title: before.title,
    status,
    percent,
    finished: form.steps.filter((step) => step.completed && !already.has(step.title)).map((step) => step.title),
  });
  await prisma.notification.create({ data: { userId: client.id, title: news.title, body: news.line, link: news.link } });
  await sendPushToUser(client.id, { title: news.title, body: news.line, url: news.link });
  try {
    await sendBrevoEmail({ to: [{ email: client.email, name: client.name }], ...news.email(client.name) });
  } catch (err) {
    console.error("[project-news] email failed", err);
    return { ok: false, error: "Saved, and it shows in their account. Only the email did not go out." };
  }
  return { ok: true };
}

export async function addProjectFile(data: FormData) {
  const session = await requireStaff();
  const { projectId, url, fileName } = z
    .object({ projectId: text.min(1), url: text.url(), fileName: text.min(1).max(200) })
    .parse(Object.fromEntries(data.entries()));
  const { project } = await prisma.projectFile.create({
    data: { projectId, url, fileName, uploadedByRole: session.user.role },
    select: { project: { select: { title: true, clientUserId: true } } },
  });
  if (project.clientUserId) {
    await tellClient(project.clientUserId, {
      title: `New file for ${project.title}`,
      subject: `NOBS AGENT sent you a file for ${project.title}`,
      text: `We added ${fileName} to ${project.title}. You can download it in your account.`,
      link: `/dashboard/projects/${projectId}`,
      button: "Open your project",
    });
  }
  revalidatePath(projectPage(projectId));
  revalidatePath("/dashboard", "layout");
}

export async function deleteProjectFile(data: FormData) {
  await requireStaff();
  const { projectId } = await prisma.projectFile.delete({ where: { id: String(data.get("id")) }, select: { projectId: true } });
  revalidatePath(projectPage(projectId));
  revalidatePath("/dashboard", "layout");
}
