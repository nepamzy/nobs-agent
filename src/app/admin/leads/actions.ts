"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireStaff() {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "STAFF") throw new Error("Not authorized.");
}

const statusSchema = z.object({ id: z.string().min(1), status: z.enum(["NEW", "CONTACTED", "WON", "CLOSED"]) });

export async function setLeadStatus(formData: FormData) {
  await requireStaff();
  const { id, status } = statusSchema.parse(Object.fromEntries(formData));
  await prisma.lead.update({ where: { id }, data: { status } });
  revalidatePath("/admin", "layout");
}

/** Opening the chat is the first contact, so it moves a new lead along by itself. */
export async function markContacted(id: string) {
  await requireStaff();
  await prisma.lead.updateMany({ where: { id, status: "NEW" }, data: { status: "CONTACTED" } });
  revalidatePath("/admin", "layout");
}

const noteSchema = z.object({ id: z.string().min(1), note: z.string().trim().max(3000) });

export async function saveLeadNote(formData: FormData) {
  await requireStaff();
  const { id, note } = noteSchema.parse(Object.fromEntries(formData));
  await prisma.lead.update({ where: { id }, data: { note: note || null } });
  revalidatePath("/admin/leads");
}

export async function deleteLead(formData: FormData) {
  await requireStaff();
  await prisma.lead.deleteMany({ where: { id: String(formData.get("id") ?? "") } });
  revalidatePath("/admin", "layout");
}
