"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { verifyRevenuePin } from "@/lib/revenue-pin";
import { PAYMENTS_COOKIE, isPaymentsUnlocked, makeUnlockValue } from "@/lib/payments-unlock";
import { authorizeBookingPayment, confirmBookingWithDeposit, type Saved } from "@/app/admin/bookings/actions";

export async function clearAllPaymentData() {
  const session = await auth();
  // ADMIN only, not STAFF, this wipes every payment figure across the
  // whole site and can't be undone, deliberately the highest bar this
  // app has for any single action.
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Not authorized.");
  }
  if (!(await isPaymentsUnlocked(session.user.id))) {
    throw new Error("Payments are locked. Unlock them with your PIN first.");
  }

  await prisma.$transaction([
    // Referral commissions reference BookingPayment rows, so they have to
    // go first — otherwise deleting the payments they point to would hit
    // a foreign-key wall.
    prisma.referralCommission.deleteMany({}),
    prisma.bookingPayment.deleteMany({}),
    // The agreed price goes too, otherwise it would come back as "still to
    // come". A confirmed booking without a price waits for one again. Calls
    // that were declined, cancelled or finished stay as they are.
    prisma.booking.updateMany({
      data: {
        amountPaid: 0,
        internationalAmountPaid: 0,
        depositPaid: false,
        depositPaidAt: null,
        agreedAmount: null,
        depositPercentage: null,
        depositAmount: null,
        internationalAgreedAmount: null,
        internationalDepositAmount: null,
      },
    }),
    prisma.booking.updateMany({ where: { status: "CONFIRMED" }, data: { status: "PENDING", confirmedAt: null } }),
    // Wiping payments would otherwise leave referrals permanently
    // "converted" at a locked-in rate with no actual payment behind it,
    // and partners' tier progress stuck at whatever it was — reset both
    // back to their pre-payment state along with everything else here.
    prisma.referral.updateMany({
      data: {
        status: "PENDING",
        commissionRatePercent: null,
        tierPositionAtQualification: null,
        convertedAt: null,
      },
    }),
    prisma.referralPartner.updateMany({ data: { paidReferralCount: 0 } }),
  ]);

  revalidatePath("/admin/payments");
  revalidatePath("/admin/analytics");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/clients");
  revalidatePath("/dashboard/payments");
  revalidatePath("/admin/partners");
  revalidatePath("/partner");
}

// ---------- Forms on the Payments page ----------

/** What is wrong, or null when this person may work with the money. */
async function notAllowed(): Promise<string | null> {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) return "Sign in again as an admin.";
  // Money actions need the PIN to have been entered (see payments-unlock.ts).
  if (!(await isPaymentsUnlocked(session.user.id))) {
    return "Payments are locked again. Load the page and enter your PIN.";
  }
  return null;
}

// ---------- The privacy eye ----------
export type UnlockResult = { ok: true } | { ok: false; error: string };

export async function unlockPaymentsAction(formData: FormData): Promise<UnlockResult> {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    return { ok: false, error: "Not authorized." };
  }
  // Shares the analytics PIN's attempt budget so the PIN can't be guessed
  // twice as fast by switching pages.
  const { success } = rateLimit(`revenue-pin:${session.user.id}`, 5, 5 * 60_000);
  if (!success) return { ok: false, error: "Too many tries. Wait five minutes, then try again." };

  const pin = formData.get("pin");
  if (typeof pin !== "string") return { ok: false, error: "Invalid input." };
  if (!(await verifyRevenuePin(pin))) return { ok: false, error: "That is not the PIN. Try again." };

  const { value, maxAge } = makeUnlockValue(session.user.id);
  (await cookies()).set(PAYMENTS_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge,
  });
  revalidatePath("/admin/payments");
  return { ok: true };
}

export async function lockPaymentsAction(): Promise<void> {
  (await cookies()).delete({ name: PAYMENTS_COOKIE, path: "/admin" });
  revalidatePath("/admin/payments");
}

export async function approvePaymentAction(formData: FormData): Promise<Saved> {
  const problem = await notAllowed();
  if (problem) return { ok: false, error: problem };
  const form = new FormData();
  form.set("id", String(formData.get("id") ?? ""));
  form.set("mode", "amount");
  form.set("value", String(formData.get("amountNaira") ?? ""));
  form.set("agreedAmountNaira", String(formData.get("agreedAmountNaira") ?? ""));
  form.set("note", String(formData.get("note") ?? ""));
  return authorizeBookingPayment(form);
}

export async function setPriceAction(formData: FormData): Promise<Saved> {
  const problem = await notAllowed();
  if (problem) return { ok: false, error: problem };
  const saved = await confirmBookingWithDeposit(formData);
  revalidatePath("/admin/payments");
  return saved;
}

export async function linkClientAction(formData: FormData): Promise<Saved> {
  const problem = await notAllowed();
  if (problem) return { ok: false, error: problem };

  const id = String(formData.get("id") ?? "");
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) {
    await prisma.booking.update({ where: { id }, data: { clientId: null } });
  } else {
    const client = await prisma.client.findUnique({ where: { id: clientId } });
    if (!client) return { ok: false, error: "That client was deleted. Load the page again." };
    // If the client has an account, link it too so the booking, its
    // invoice and receipts show up in their own dashboard.
    await prisma.booking.update({
      where: { id },
      data: { clientId: client.id, ...(client.userId ? { userId: client.userId } : {}) },
    });
  }
  revalidatePath("/admin/payments");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/clients");
  revalidatePath("/dashboard/payments");
  return { ok: true };
}
