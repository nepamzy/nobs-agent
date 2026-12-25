import "server-only";
import { after } from "next/server";
import type { Booking } from "@prisma/client";
import { sendBrevoEmail } from "@/lib/brevo";
import { notifyFlowmint } from "@/lib/flowmint";
import { commissionEarned, overrideEarned } from "@/lib/partner-email";
import { prepareReceiptDelivery } from "@/lib/payment-receipt";
import { prisma } from "@/lib/prisma";
import { buildReceiptHtml } from "@/lib/receipt";
import type { CommissionEmailData } from "@/lib/referral-commission";
import { studioEmail } from "@/lib/studio-email";

type SavedPayment = {
  booking: Pick<Booking, "id" | "fullName" | "email" | "serviceInterest">;
  provider: "paystack" | "flutterwave" | "manual";
  reference: string;
  /** Kobo, or the smallest unit of the other currency. */
  amount: number;
  totalPaid: number;
  agreed: number;
  currency: string;
  commissions: CommissionEmailData[];
  note?: string | null;
};

/**
 * What follows a payment that is already saved: receipts, the partner's
 * commission email, FLOWMINT. It runs once the answer is on its way, and a
 * problem here is only logged, so a refused email can never make a saved
 * payment look like it failed.
 */
export function afterPayment(payment: SavedPayment) {
  const { booking, provider, reference, amount, totalPaid, agreed, currency } = payment;

  notifyFlowmint("payment_received", {
    bookingId: booking.id,
    client: booking.fullName,
    email: booking.email,
    service: booking.serviceInterest,
    provider,
    reference,
    amountPaid: amount,
    totalPaid,
    agreedAmount: agreed,
    currency,
    ...(currency === "NGN" && { amountUnit: "kobo" }),
    ...(payment.note && { note: payment.note }),
  });

  after(async () => {
    const jobs = [
      // "Pay the first part" on their page is done with now.
      prisma.notification.updateMany({
        where: { link: `/pay/${booking.id}`, readAt: null, createdAt: { lt: new Date(Date.now() - 5000) } },
        data: { readAt: new Date() },
      }),
      ...(process.env.BREVO_API_KEY ? [sendReceipts(payment), ...payment.commissions.map(sendCommission)] : []),
    ];
    for (const job of await Promise.allSettled(jobs)) {
      if (job.status === "rejected") console.error(`[after-payment] ${reference}`, job.reason);
    }
  });
}

async function sendReceipts({ booking, provider, reference, amount, totalPaid, agreed, currency }: SavedPayment) {
  const receipt = await prepareReceiptDelivery(reference);
  const htmlContent = buildReceiptHtml({
    clientName: booking.fullName,
    serviceInterest: booking.serviceInterest,
    reference,
    paidThisTransaction: amount,
    totalPaid,
    agreedAmount: agreed,
    paidAt: new Date(),
    currency,
    receiptCode: receipt?.code,
    receiptUrl: receipt?.url,
    qrUrl: receipt?.qrUrl,
  });
  const attachment = receipt?.attachment;

  await Promise.all([
    sendBrevoEmail({
      to: [{ email: booking.email, name: booking.fullName }],
      subject: totalPaid >= agreed ? "Paid in full, thank you" : "Payment received",
      htmlContent,
      attachment,
    }),
    sendBrevoEmail({
      to: [{ email: studioEmail() }],
      subject: `${provider === "manual" ? "Payment recorded by hand" : "Payment received"}: ${booking.fullName.replace(/\s+/g, " ")}`,
      htmlContent,
      attachment,
    }),
  ]);
}

function sendCommission(data: CommissionEmailData) {
  return sendBrevoEmail({
    to: [{ email: data.partnerEmail, name: data.partnerName }],
    ...(data.kind === "base" ? commissionEarned(data) : overrideEarned(data)),
  });
}
