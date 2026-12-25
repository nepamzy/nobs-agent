"use server";

import { z } from "zod";
import { auth } from "@/auth";
import type { Saved } from "@/app/admin/bookings/actions";
import { prisma } from "@/lib/prisma";
import { refreshSite } from "@/lib/refresh-site";

const profile = (problem: string) =>
  z
    .string()
    .trim()
    .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
    .refine((value) => !value || URL.canParse(value), problem)
    .transform((value) => value || null);

const founderSchema = z.object({
  name: z.string().trim().min(2, "Write the name.").max(150, "The name is too long."),
  photoUrl: z
    .string()
    .trim()
    .transform((value) => value || null),
  githubUrl: profile("The GitHub address does not look right."),
  linkedinUrl: profile("The LinkedIn address does not look right."),
});

/** There is one founder: the first save adds the row, every other one changes it. */
export async function saveFounder(data: FormData): Promise<Saved> {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "STAFF") {
    return { ok: false, error: "Sign in again as an admin, then save once more." };
  }
  const parsed = founderSchema.safeParse(Object.fromEntries(data.entries()));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const row = await prisma.founder.findFirst({ select: { id: true } });
  if (row) await prisma.founder.update({ where: { id: row.id }, data: parsed.data });
  // The table still asks for a role and a bio. No page shows them.
  else await prisma.founder.create({ data: { ...parsed.data, role: "Founder", bio: "" } });
  refreshSite();
  return { ok: true };
}
