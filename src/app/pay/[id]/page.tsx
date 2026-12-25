import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormPage } from "@/components/form-page";
import { PayBox } from "@/components/pay-box";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { When } from "@/components/when";
import { readableAmount, toMinorUnits } from "@/lib/booking-currencies";
import { T } from "@/lib/i18n/language-context";
import { MIN_INSTALLMENT_KOBO, MIN_INTERNATIONAL_INSTALLMENT_MAJOR } from "@/lib/payment-constants";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Pay for your project",
  robots: { index: false, follow: false },
  // The address is the key to this page. It must not travel to other sites.
  referrer: "no-referrer",
};

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ verify?: string }>;
}) {
  const [{ id }, { verify }] = await Promise.all([params, searchParams]);
  // A database failure goes to error.tsx next to this file. It must never look
  // like "Page not found" to someone who has just paid.
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { payments: { orderBy: { createdAt: "asc" } } },
  });
  if (!booking) notFound();

  // Naira bookings use the kobo fields. Any other currency has its own real
  // price and running total, set by an admin, never a conversion.
  const { currency } = booking;
  const naira = currency === "NGN";
  const total = naira ? booking.agreedAmount : booking.internationalAgreedAmount;
  const deposit = naira ? booking.depositAmount : booking.internationalDepositAmount;
  const paid = naira ? booking.amountPaid : booking.internationalAmountPaid;

  if (!total || !deposit) {
    return (
      <FormPage title="Nothing to pay yet" lead={<T>The amount shows here once we have agreed the price with you.</T>}>
        <div className="on-paper rounded-3xl p-6 sm:p-8">
          <p className="text-xl font-bold">
            <T>Want to know where it stands?</T>
          </p>
          <WhatsAppLink className="btn btn-action mt-5" message="Hello NOBS AGENT, I want to ask about the price of my project.">
            <T>Message us on WhatsApp</T>
          </WhatsAppLink>
        </div>
      </FormPage>
    );
  }

  const remaining = Math.max(0, total - paid);
  const first = paid === 0;
  const smallestPart = naira
    ? MIN_INSTALLMENT_KOBO
    : toMinorUnits(MIN_INTERNATIONAL_INSTALLMENT_MAJOR[currency] ?? 10, currency);
  const percent = remaining === 0 ? 100 : Math.min(99, Math.round((paid / total) * 100));
  const money = (amount: number) => readableAmount(amount, currency);

  return (
    <FormPage
      title={remaining === 0 ? "Your project is paid" : "Pay for your project"}
      lead={<T values={{ service: booking.serviceInterest, name: booking.fullName }}>{"{service}, for {name}"}</T>}
      intro={
        <div className="mt-8 max-w-[34rem]">
          <p className="text-lg font-semibold">
            <T>Left to pay</T>
          </p>
          <p className="text-[clamp(2.75rem,1.9rem+3.6vw,4.25rem)] leading-[1.1] font-extrabold tracking-tight tabular-nums">
            {money(remaining)}
          </p>
          <div aria-hidden="true" className="mt-4 h-3.5 overflow-hidden rounded-full bg-field-strong">
            <div className="h-full rounded-full bg-action" style={{ width: `${percent}%` }} />
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-2 text-lg">
            <div className="flex gap-2">
              <dt className="text-muted">
                <T>Paid so far</T>
              </dt>
              <dd className="font-semibold tabular-nums">
                {money(paid)} ({percent}%)
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted">
                <T>Whole project</T>
              </dt>
              <dd className="font-semibold tabular-nums">{money(total)}</dd>
            </div>
          </dl>
          {first && (
            <p className="mt-5 text-muted">
              <T values={{ amount: money(deposit), percent: String(booking.depositPercentage ?? Math.round((deposit / total) * 100)) }}>
                {"The first payment is at least {amount}, {percent}% of the total. Work starts once it is in."}
              </T>
            </p>
          )}
        </div>
      }
      below={
        booking.payments.length > 0 && (
          <div className="max-w-[34rem]">
            <h2 className="text-xl font-bold">
              <T>Your receipts</T>
            </h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {booking.payments.map((payment) => (
                <li key={payment.id} className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 py-2">
                  <span>
                    <span className="font-semibold tabular-nums">{money(payment.amount)}</span>{" "}
                    <span className="text-muted">
                      <When at={payment.createdAt} />
                    </span>
                  </span>
                  <Link href={`/receipt/${payment.receiptToken}`} className="link inline-flex min-h-11 items-center">
                    <T>Open receipt</T>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    >
      <PayBox
        bookingId={booking.id}
        name={booking.fullName}
        email={booking.email}
        currency={currency}
        minimum={first ? Math.min(deposit, remaining) : Math.min(smallestPart, remaining)}
        remaining={remaining}
        deposit={first}
        reference={verify}
      />
    </FormPage>
  );
}
