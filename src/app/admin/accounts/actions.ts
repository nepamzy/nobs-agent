"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { anonymizeUserAccount, restoreUserAccount } from "@/lib/delete-user-account";
import { prisma } from "@/lib/prisma";
import { refreshSite } from "@/lib/refresh-site";
import { normalizeWhatsappNumber } from "@/lib/whatsapp-link";

async function requireStaff() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) throw new Error("Not authorized.");
}

/** Closes a partner's account. Their history stays on file. */
export async function deletePartnerAccount(data: FormData) {
  await requireStaff();
  await anonymizeUserAccount(String(data.get("userId")));
  refreshSite();
  redirect("/admin/partners");
}

export async function restoreAccount(data: FormData): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireStaff();
  try {
    await restoreUserAccount(String(data.get("userId")));
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "That did not work. Try again." };
  }
  refreshSite();
  return { ok: true };
}

/**
 * Moves the bookings and projects of a deleted account (and its client record, when the new
 * account has none) to the account the same person uses now. Partner history is
 * never moved: money to pay out hangs on it, so that needs a decision by hand.
 */
export async function joinOldAccount(data: FormData): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireStaff();
  const newUserId = String(data.get("newUserId") ?? "");
  const lookup = String(data.get("lookup") ?? "").trim();
  const email = lookup.toLowerCase();
  const phone = normalizeWhatsappNumber(lookup);

  const deleted = await prisma.user.findMany({ where: { deletedAt: { not: null } }, include: { client: true } });
  const old = deleted.find(
    (user) =>
      user.id !== newUserId &&
      (user.originalEmail?.toLowerCase() === email || (phone !== null && normalizeWhatsappNumber(user.phone) === phone)),
  );
  if (!old) return { ok: false, error: "No deleted account used that phone number or email." };

  await prisma.$transaction(async (tx) => {
    await tx.booking.updateMany({ where: { userId: old.id }, data: { userId: newUserId } });
    await tx.project.updateMany({ where: { clientUserId: old.id }, data: { clientUserId: newUserId } });
    // Two client records are never merged into one.
    if (old.client && !(await tx.client.findUnique({ where: { userId: newUserId } }))) {
      await tx.client.update({ where: { id: old.client.id }, data: { userId: newUserId } });
    }
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
