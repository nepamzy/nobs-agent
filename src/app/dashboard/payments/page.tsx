import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { auth } from "@/auth";
import { When } from "@/components/when";
import { moneyOf } from "@/lib/booking-money";
import { T } from "@/lib/i18n/language-context";
import { markNotificationsRead } from "@/lib/messaging";
import { bookingsFor } from "@/lib/my-bookings";
import { prisma } from "@/lib/prisma";
import { receiptCode } from "@/lib/receipts";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage() {
  const session = await auth();
  const userId = session!.user.id;
  await markNotificationsRead(userId, "/dashboard/payments");
  const { where: mine } = await bookingsFor(userId);
  const bookings = (
    await prisma.booking.findMany({
      where: { AND: [mine, { status: { notIn: ["REJECTED", "CANCELLED"] } }] },
      orderBy: { createdAt: "desc" },
      include: { payments: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
    })
  )
    .map((booking) => ({ ...booking, money: moneyOf(booking) }))
    .filter((booking) => booking.money.priced);

  return (
    <div className="grid gap-6">
      <h1 className="display-md">
        <T>Payments</T>
      </h1>

      {bookings.length === 0 && (
        <p className="glass max-w-[60ch] rounded-2xl p-6 text-muted">
          <T>
            There is nothing to pay. Once we agree on a price for your project, you pay here in one go or in parts, and
            find every receipt.
          </T>
        </p>
      )}

      {bookings.map(({ money, ...booking }) => (
        <section key={booking.id} className="glass rounded-2xl p-5 sm:p-7">
          <h2 className="text-xl font-bold">
            <T>{booking.serviceInterest}</T>
          </h2>

          <p className="mt-3 text-4xl font-bold tabular-nums">
            {money.remaining > 0 ? money.show(money.remaining) : <T>Paid in full</T>}
          </p>
          {money.remaining > 0 && (
            <p className="text-muted">
              <T>left to pay</T>
            </p>
          )}
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-field-strong">
            <div className="h-full rounded-full bg-good" style={{ width: `${money.percent}%` }} />
          </div>
          <p className="mt-2 text-muted">
            <T values={{ paid: money.show(money.paid), total: money.show(money.total) }}>{"{paid} of {total} paid"}</T>
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {money.remaining > 0 && (
              <Link href={`/pay/${booking.id}`} className="btn btn-action">
                {money.paid > 0 ? (
                  <T>Pay another part</T>
                ) : (
                  <T values={{ amount: money.show(Math.min(money.deposit, money.remaining)) }}>
                    {"Pay the first {amount}"}
                  </T>
                )}
              </Link>
            )}
            {money.paid > 0 && (
              <a href={`/invoice/${booking.invoiceToken}/pdf`} className="link inline-flex min-h-11 items-center gap-2">
                <Download size={18} aria-hidden="true" />
                <T>Invoice</T>
              </a>
            )}
            {money.naira && booking.status === "CONFIRMED" && (
              <a href={`/api/bookings/${booking.id}/agreement`} className="link inline-flex min-h-11 items-center gap-2">
                <Download size={18} aria-hidden="true" />
                <T>Agreement</T>
              </a>
            )}
          </div>

          {booking.payments.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <h3 className="font-bold">
                <T>Receipts</T>
              </h3>
              <ul className="mt-1 divide-y divide-line">
                {booking.payments.map((payment) => (
                  <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-4 py-1.5">
                    <Link
                      href={`/receipt/${payment.receiptToken}`}
                      target="_blank"
                      className="link inline-flex min-h-11 items-center"
                    >
                      {receiptCode(payment.receiptNumber)}
                    </Link>
                    <span className="text-muted">
                      <When at={payment.createdAt} />
                    </span>
                    <span className="font-semibold tabular-nums">{money.show(payment.amount)}</span>
                    <a
                      href={`/receipt/${payment.receiptToken}/pdf`}
                      className="link inline-flex min-h-11 items-center gap-2"
                    >
                      <Download size={18} aria-hidden="true" />
                      PDF
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
