"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import type { Saved } from "@/app/admin/bookings/actions";
import { prisma } from "@/lib/prisma";
import { blankAnswers, type ScopingAnswer } from "@/lib/scoping-notes";

async function staff() {
  const session = await auth();
  return session && (session.user.role === "ADMIN" || session.user.role === "STAFF") ? session : null;
}

/** Opens a new page of questions for a client. */
export async function startNotes(data: FormData): Promise<Saved> {
  const session = await staff();
  if (!session) return { ok: false, error: "Sign in again as an admin, then try once more." };
  const clientId = String(data.get("clientId") ?? "");
  const packageKey = String(data.get("packageKey") ?? "");
  const answers = blankAnswers(packageKey);
  if (!clientId) return { ok: false, error: "Choose the client." };
  if (!answers) return { ok: false, error: "Choose what they want built." };

  const notes = await prisma.clientBrief.create({
    data: { clientId, packageKey, packageName: packageKey, answers, createdBy: session.user.email ?? session.user.id },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/clients/${clientId}/briefs/${notes.id}`);
}

const answersSchema = z
  .array(z.object({ group: z.string(), question: z.string(), checked: z.boolean(), comment: z.string() }))
  .max(200);

/** Called while the notes are typed, so it must stay quick and quiet. */
export async function saveNotes(id: string, answers: ScopingAnswer[]): Promise<boolean> {
  if (!(await staff())) return false;
  const parsed = answersSchema.safeParse(answers);
  if (!parsed.success || !id) return false;
  const { count } = await prisma.clientBrief.updateMany({ where: { id }, data: { answers: parsed.data } });
  return count === 1;
}

export async function deleteNotes(data: FormData) {
  if (!(await staff())) throw new Error("Not authorized.");
  const { clientId } = await prisma.clientBrief.delete({
    where: { id: String(data.get("id")) },
    select: { clientId: true },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/clients/${clientId}`);
}
