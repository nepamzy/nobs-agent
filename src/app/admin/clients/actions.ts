"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { anonymizeUserAccount } from "@/lib/delete-user-account";

async function requireAdmin() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Not authorized.");
  }
}

const clientSchema = z.object({
  name: z.string().trim().min(2).max(150),
  organization: z.string().trim().max(150).optional().or(z.literal("")),
  sector: z.string().trim().max(100).optional().or(z.literal("")),
  logoUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function createClient(formData: FormData) {
  await requireAdmin();
  const parsed = clientSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  await prisma.client.create({
    data: {
      name: parsed.data.name,
      organization: parsed.data.organization || null,
      sector: parsed.data.sector || null,
      logoUrl: parsed.data.logoUrl || null,
    },
  });

  revalidatePath("/admin/clients");
  revalidatePath("/");
}

export async function updateClient(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("Missing client id.");

  const parsed = clientSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  await prisma.client.update({
    where: { id },
    data: {
      name: parsed.data.name,
      organization: parsed.data.organization || null,
      sector: parsed.data.sector || null,
      logoUrl: parsed.data.logoUrl || null,
    },
  });

  revalidatePath("/admin/clients");
  revalidatePath("/");
}

export async function deleteClient(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("Missing client id.");

  // The login account behind this client, if there is one. Deleting only the
  // client profile used to leave that account (and its email) behind, so the
  // person could never sign up again with the same email.
  const existing = await prisma.client.findUnique({ where: { id }, select: { userId: true } });

  // A hard delete, but done safely: detach dependent records first so a
  // foreign-key constraint doesn't silently block the delete. Testimonials
  // belong to the client so they go too; projects and bookings are kept
  // (they're real project/payment history) but unlinked from this client.
  await prisma.$transaction([
    prisma.testimonial.deleteMany({ where: { clientId: id } }),
    prisma.project.updateMany({ where: { clientId: id }, data: { clientId: null } }),
    prisma.booking.updateMany({ where: { clientId: id }, data: { clientId: null } }),
    prisma.client.delete({ where: { id } }),
  ]);

  // Free the email: the account is anonymised (its records stay on file) so
  // the same address can be used to sign up again. Staff accounts are never
  // touched, and an already-deleted account is simply skipped.
  if (existing?.userId) {
    try {
      await anonymizeUserAccount(existing.userId);
    } catch (err) {
      console.error("[deleteClient] could not free the login email", err);
    }
  }

  revalidatePath("/admin/clients");
  revalidatePath("/admin/trash");
  revalidatePath("/");
}

const testimonialSchema = z.object({
  clientId: z.string().trim().min(1),
  quote: z.string().trim().min(5),
  rating: z.coerce.number().int().min(1).max(5),
});

export async function createTestimonial(formData: FormData) {
  await requireAdmin();
  const parsed = testimonialSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  await prisma.testimonial.create({
    data: { ...parsed.data, approved: true },
  });

  revalidatePath("/admin/clients");
  revalidatePath("/testimonials");
}

export async function toggleTestimonialFeatured(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  const featured = formData.get("featured") === "true";
  if (typeof id !== "string") throw new Error("Missing testimonial id.");

  await prisma.testimonial.update({ where: { id }, data: { featured: !featured } });
  revalidatePath("/admin/clients");
  revalidatePath("/testimonials");
}

export async function deleteTestimonial(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("Missing testimonial id.");

  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/admin/clients");
  revalidatePath("/testimonials");
}
