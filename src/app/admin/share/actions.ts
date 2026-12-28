"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import type { Saved } from "@/app/admin/bookings/actions";
import { isCloudinaryUrl } from "@/lib/is-cloudinary-url";
import { prisma } from "@/lib/prisma";

const SIGN_IN = "Sign in again as an admin, then save once more.";

async function staff() {
  const session = await auth();
  return session && (session.user.role === "ADMIN" || session.user.role === "STAFF") ? session : null;
}

const flyerSchema = z.object({
  id: z.string().trim().min(1).max(200),
  headline: z.string().trim().max(90, "Keep the words on the flyer under 90 letters."),
  text: z.string().trim().max(1000, "The words under it are too long."),
  // Uploaded to Cloudinary, or one of the site's own pictures. A picture from
  // another site can't be turned into a file in the browser.
  picture: z
    .string()
    .trim()
    .refine((url) => !url || isCloudinaryUrl(url) || /^\/[\w./-]+$/.test(url), "Upload the flyer here instead of pasting its address."),
});

/** Keeps the words and the flyer the admin chose for one post. Empty keeps the post's own. */
export async function saveFlyer(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  const parsed = flyerSchema.safeParse(Object.fromEntries(data.entries()));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { id, ...fields } = parsed.data;
  const changes = { headline: fields.headline || null, text: fields.text || null, picture: fields.picture || null };
  if (!changes.headline && !changes.text && !changes.picture) {
    await prisma.sharePost.deleteMany({ where: { id } });
  } else {
    await prisma.sharePost.upsert({ where: { id }, create: { id, ...changes }, update: changes });
  }
  revalidatePath("/admin/share", "layout");
  return { ok: true };
}

/** Back to the post's own words and picture. */
export async function resetFlyer(data: FormData): Promise<Saved> {
  if (!(await staff())) return { ok: false, error: SIGN_IN };
  const id = String(data.get("id"));
  await prisma.sharePost.deleteMany({ where: { id } });
  revalidatePath("/admin/share", "layout");
  redirect(`/admin/share/${encodeURIComponent(id)}`);
}
