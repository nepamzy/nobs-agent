"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { refreshSite } from "@/lib/refresh-site";

async function idFrom(data: FormData): Promise<string> {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) throw new Error("Not authorized.");
  const id = data.get("id");
  if (typeof id !== "string" || !id) throw new Error("Missing id.");
  return id;
}

/** Puts it on the website, or takes it off again. */
export async function showTestimonial(data: FormData) {
  const id = await idFrom(data);
  const approved = data.get("show") === "yes";
  await prisma.testimonial.update({ where: { id }, data: approved ? { approved } : { approved, featured: false } });
  refreshSite();
}

/** The big one on the homepage. There is only one. */
export async function putTestimonialFirst(data: FormData) {
  const id = await idFrom(data);
  await prisma.$transaction([
    prisma.testimonial.updateMany({ where: { featured: true }, data: { featured: false } }),
    prisma.testimonial.update({ where: { id }, data: { featured: true, approved: true } }),
  ]);
  refreshSite();
}

export async function deleteTestimonial(data: FormData) {
  const id = await idFrom(data);
  await prisma.testimonial.delete({ where: { id } });
  refreshSite();
}

/** One that reached us another way, typed in by us. `id` is the client. */
export async function addTestimonial(data: FormData) {
  const clientId = await idFrom(data);
  const quote = String(data.get("quote") ?? "").trim();
  const rating = Number(data.get("rating"));
  if (quote.length < 5 || quote.length > 3000 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Invalid input.");
  }
  await prisma.testimonial.create({ data: { clientId, quote, rating, approved: true } });
  refreshSite();
}
