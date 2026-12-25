import type { Metadata } from "next";
import { auth } from "@/auth";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { HidePaymentsButton, PaymentsLockedCard } from "@/components/admin/payments-lock";
import { PaymentsBoard, type BoardBooking } from "@/components/admin/payments-board";
import { isPaymentsUnlocked } from "@/lib/payments-unlock";
import { prisma } from "@/lib/prisma";
import { isRevenuePinSet } from "@/lib/revenue-pin";
import { clearAllPaymentData } from "./actions";

export const metadata: Metadata = { title: "Payments" };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;

export default async function AdminPaymentsPage() {
  const session = await auth();
  // Locked: read nothing from the database. The only thing sent to the
  // browser is the locked card.
  if (!session || !(await isPaymentsUnlocked(session.user.id))) {
    return (
      <div>
        <h1 className="display-md">Payments</h1>
        <PaymentsLockedCard pinIsSet={await isRevenuePinSet()} />
      </div>
    );
  }

  const [rows, clients] = await Promise.all([
    prisma.booking.findMany({
      where: { status: { notIn: ["CANCELLED", "REJECTED"] } },
      orderBy: { createdAt: "desc" },
      take: 300,
      include: { client: { select: { name: true } }, payments: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
    }),
    prisma.client.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, organization: true } }),
  ]);

  // Naira bookings only: the totals add up one currency.
  const inNaira = rows.filter((row) => row.currency === "NGN");
  const received = inNaira.reduce((sum, row) => sum + row.amountPaid, 0);
  const toCome = inNaira.reduce((sum, row) => sum + Math.max(0, (row.agreedAmount ?? 0) - row.amountPaid), 0);

  const board: BoardBooking[] = rows
    .map((row) => ({
      id: row.id,
      fullName: row.fullName,
      service: row.serviceInterest,
      currency: row.currency,
      agreedTotal: row.currency === "NGN" ? row.agreedAmount : row.internationalAgreedAmount,
      paid: row.payments.reduce((sum, payment) => sum + payment.amount, 0),
      clientId: row.clientId,
      clientName: row.client?.name ?? null,
      invoiceNumber: row.invoiceNumber,
      invoiceToken: row.invoiceToken,
      payments: row.payments.map((payment) => ({
        id: payment.id,
        number: payment.receiptNumber,
        token: payment.receiptToken,
        date: payment.createdAt.toISOString(),
        method: payment.provider,
        amount: payment.amount,
        note: payment.note,
      })),
    }))
    // Bookings that still need a price come first.
    .sort((a, b) => Number(a.agreedTotal !== null) - Number(b.agreedTotal !== null));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display-md">Payments</h1>
          <p className="mt-2 max-w-[62ch] text-muted">
            Agree a price, record money that arrived, and open the receipt or invoice for any payment.
          </p>
        </div>
        <HidePaymentsButton />
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        <li className="glass rounded-2xl p-5">
          <p className="text-3xl font-bold break-words text-good tabular-nums">{naira(received)}</p>
          <p className="text-muted">received</p>
        </li>
        <li className="glass rounded-2xl p-5">
          <p className="text-3xl font-bold break-words tabular-nums">{naira(toCome)}</p>
          <p className="text-muted">still to come</p>
        </li>
      </ul>

      <PaymentsBoard bookings={board} clients={clients} />

      {session.user.role === "ADMIN" && (
        <details>
          <summary className="link flex min-h-11 w-fit cursor-pointer items-center">Delete every payment</summary>
          <form action={clearAllPaymentData} className="glass mt-2 rounded-2xl p-5">
            <p className="max-w-[62ch]">
              This deletes every payment, receipt, agreed price and partner commission on the whole site. It can’t be
              undone. It is only meant for clearing test payments before the first real one.
            </p>
            <ConfirmSubmit
              message="Delete every payment, receipt, agreed price and partner commission on the whole site? This can't be undone."
              className="btn btn-line btn-sm mt-4 text-bad"
            >
              Delete every payment
            </ConfirmSubmit>
          </form>
        </details>
      )}
    </div>
  );
}
