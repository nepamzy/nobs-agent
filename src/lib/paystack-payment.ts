import { afterPayment } from "@/lib/after-payment";
import { prisma } from "@/lib/prisma";
import { isUniqueConstraintError } from "@/lib/prisma-errors";
import { recordReferralCommissionIfApplicable, type CommissionEmailData } from "@/lib/referral-commission";

// Records one Paystack payment against a booking. Shared by the two ways a
// payment can reach us:
//   - src/app/api/paystack/verify/route.ts: the client's browser, after
//     Paystack redirects it back to /pay/[bookingId]
//   - src/app/api/paystack/webhook/route.ts: Paystack's own server-to-
//     server notification, which still arrives if the client closed the tab
//     before the redirect finished
// Whichever arrives second finds the payment already recorded (the
// BookingPayment.reference unique constraint) and does nothing, so a
// payment is never counted twice and the receipt emails go out once.

export type RecordPaymentResult =
  | { ok: true; alreadyPaid: true }
  | { ok: true; alreadyPaid: false; totalPaid: number; agreedAmount: number }
  | { ok: false; status: number; error: string };

export async function recordPaystackPayment({
  reference,
  bookingId,
  secretKey,
}: {
  reference: string;
  bookingId: string;
  secretKey: string;
}): Promise<RecordPaymentResult> {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || !booking.agreedAmount || !booking.depositAmount) {
    return { ok: false, status: 404, error: "Booking not found." };
  }

  // Idempotency: if this exact transaction was already recorded (the
  // browser retried after a network blip, or the webhook got here first),
  // don't double-count it.
  const existingPayment = await prisma.bookingPayment.findUnique({ where: { reference } });
  if (existingPayment) {
    return { ok: true, alreadyPaid: true };
  }

  // The one step that actually matters: ask Paystack directly whether
  // this reference was really paid, and for how much. Never trust a
  // client-submitted amount, only what Paystack itself confirms.
  const verifyRes = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${secretKey}` } }
  );
  const verifyJson = await verifyRes.json();

  if (!verifyRes.ok || verifyJson?.data?.status !== "success") {
    return { ok: false, status: 400, error: "Payment could not be verified." };
  }

  // src/app/api/paystack/initialize/route.ts tags every transaction with
  // the booking it was started for. A reference paid for one booking must
  // never be applied to another.
  const paidForBookingId = verifyJson.data.metadata?.bookingId;
  if (paidForBookingId && paidForBookingId !== booking.id) {
    return { ok: false, status: 400, error: "Payment does not belong to this booking." };
  }

  const paidAmount: number = verifyJson.data.amount;
  const remainingBefore = booking.agreedAmount - booking.amountPaid;
  const isFirstPayment = booking.amountPaid === 0;

  // Business rule enforcement, even though the checkout UI already tries
  // to prevent these, the server is the actual authority.
  if (isFirstPayment && paidAmount < booking.depositAmount) {
    return { ok: false, status: 400, error: "First payment must meet the minimum deposit." };
  }
  if (paidAmount > remainingBefore) {
    return { ok: false, status: 400, error: "Payment exceeds the remaining balance." };
  }

  const newTotalPaid = booking.amountPaid + paidAmount;

  // Fifteen seconds instead of Prisma's usual five: Paystack has the client's
  // money by now, so a slow database must not end in nothing being recorded.
  let commissions: CommissionEmailData[] = [];
  try {
    await prisma.$transaction(async (tx) => {
      const payment = await tx.bookingPayment.create({
        data: { bookingId: booking.id, amount: paidAmount, provider: "paystack", reference },
      });
      await tx.booking.update({
        where: { id: booking.id },
        data: {
          amountPaid: newTotalPaid,
          depositPaid: true,
          depositPaidAt: booking.depositPaidAt ?? new Date(),
          paystackReference: booking.paystackReference ?? reference,
        },
      });
      commissions = await recordReferralCommissionIfApplicable(tx, {
        bookingUserId: booking.userId,
        bookingPaymentId: payment.id,
        paidAmountKobo: paidAmount,
      });
    }, { timeout: 15000 });
  } catch (err) {
    // The browser verify and the webhook can arrive at the same moment and
    // both pass the findUnique check above. The reference's unique
    // constraint lets exactly one of them commit; the other lands here.
    if (isUniqueConstraintError(err)) {
      return { ok: true, alreadyPaid: true };
    }
    throw err;
  }

  afterPayment({
    booking,
    provider: "paystack",
    reference,
    amount: paidAmount,
    totalPaid: newTotalPaid,
    agreed: booking.agreedAmount,
    currency: "NGN",
    commissions,
  });

  return { ok: true, alreadyPaid: false, totalPaid: newTotalPaid, agreedAmount: booking.agreedAmount };
}
