"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { anonymizeUserAccount } from "@/lib/delete-user-account";
import { prisma } from "@/lib/prisma";
import { refreshSite } from "@/lib/refresh-site";

async function requireStaff() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) throw new Error("Not authorized.");
}

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((text) => text || null);

const clientSchema = z.object({
  name: z.string().trim().min(2).max(150),
  organization: optional(150),
  sector: optional(100),
});

const clientFrom = (data: FormData) => clientSchema.parse(Object.fromEntries(data.entries()));

export async function createClient(data: FormData) {
  await requireStaff();
  await prisma.client.create({ data: clientFrom(data) });
  revalidatePath("/admin/clients");
}

export async function updateClient(data: FormData) {
  await requireStaff();
  await prisma.client.update({ where: { id: String(data.get("id")) }, data: clientFrom(data) });
  // Their name and business stand under what they said about us.
  refreshSite();
}

export async function deleteClient(data: FormData) {
  await requireStaff();
  const id = String(data.get("id"));
  const client = await prisma.client.findUnique({ where: { id }, select: { userId: true } });
  if (!client) redirect("/admin/clients");

  if (client.userId) {
    // They have an account: it is closed and its email is free to sign up with
    // again. Everything stays on file, and "Deleted" can bring it back.
    await anonymizeUserAccount(client.userId);
  } else {
    // A name we typed in ourselves. Projects and bookings are real history, so
    // they stay, without this client on them.
    await prisma.$transaction([
      prisma.testimonial.deleteMany({ where: { clientId: id } }),
      prisma.project.updateMany({ where: { clientId: id }, data: { clientId: null } }),
      prisma.booking.updateMany({ where: { clientId: id }, data: { clientId: null } }),
      prisma.client.delete({ where: { id } }),
    ]);
  }
  refreshSite();
  redirect("/admin/clients");
}
