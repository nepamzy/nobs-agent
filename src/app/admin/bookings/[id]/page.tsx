import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone } from "lucide-react";
import { uploadBookingFile } from "@/app/dashboard/projects/booking-actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { PriceForm } from "@/components/admin/price-form";
import { RecordPaymentForm } from "@/components/admin/record-payment-form";
import { StartProject } from "@/components/admin/start-project";
import { AttachFile } from "@/components/attach-file";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { moneyOf } from "@/lib/booking-money";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { dayAndTime, shortDate } from "@/lib/dates";
import { siteBase } from "@/lib/email-layout";
import { accountOf } from "@/lib/my-bookings";
import { callTime } from "@/lib/nigeria-time";
import { bookingStatus, meetingName } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { paymentMethodLabel, receiptCode } from "@/lib/receipts";
import { suggestedPrice } from "@/lib/suggested-price";
import { normalizeWhatsappNumber, readablePhone, whatsappLinkTo } from "@/lib/whatsapp-link";
import { removeBookingPayment, updateBookingStatus } from "../actions";
import { DeleteBookingButton } from "./delete-booking-button";

export const metadata: Metadata = { title: "Booking" };

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      payments: { orderBy: { createdAt: "asc" } },
      files: { orderBy: { createdAt: "desc" } },
      user: { select: { phone: true, deletedAt: true } },
      client: { select: { organization: true } },
    },
  });
  if (!booking) notFound();
  const account = booking.user?.deletedAt ? null : await accountOf(booking);
  const projects = account
    ? await prisma.project.findMany({
        where: { clientUserId: account },
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true },
      })
    : [];

  const money = moneyOf(booking);
  const suggested = money.priced ? null : await suggestedPrice(booking.currency, booking.serviceInterest);
  const first = booking.fullName.split(/\s+/)[0];
  const phone = normalizeWhatsappNumber(booking.user?.phone);
  const payLink = `${siteBase()}/pay/${id}`;
  const askToPay = `Hello ${first}, your ${booking.serviceInterest} project is confirmed at ${money.show(money.total)}. ${
    money.paid === 0
      ? `Pay the first ${money.show(money.deposit)} here and we start:`
      : `${money.show(money.remaining)} is left to pay. You can do that here:`
  } ${payLink}`;
  const open = booking.status === "PENDING" || booking.status === "CONFIRMED";

  const facts = [
    ["Wants", booking.serviceInterest],
    ["Budget", booking.budgetRange],
    ["Call", `${meetingName[booking.meetingType] ?? booking.meetingType}, ${callTime(booking.scheduledFor)}, Nigerian time`],
    ["Asked on", dayAndTime(booking.createdAt)],
  ];

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/bookings" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All bookings
        </Link>
        <h1 className="display-md">{booking.fullName}</h1>
        <p className="text-muted">
          <a href={`mailto:${booking.email}`} className="link break-all">
            {booking.email}
          </a>
          , {bookingStatus[booking.status].toLowerCase()}
        </p>
        {phone && (
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={whatsappLinkTo(phone, `Hello ${first}, this is NOBS AGENT about your ${booking.serviceInterest} project.`)!}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-brand btn-sm"
            >
              <WhatsAppIcon size={18} />
              Message on WhatsApp
            </a>
            <a href={`tel:+${phone}`} className="btn btn-line btn-sm">
              <Phone size={18} aria-hidden="true" />
              Call {readablePhone(phone)}
            </a>
          </div>
        )}
      </div>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-3 text-xl font-bold">What they asked for</h2>
        <dl className="grid gap-x-5 gap-y-1 sm:grid-cols-[auto_1fr]">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="mb-2 sm:mb-0">{value}</dd>
            </div>
          ))}
        </dl>
        {booking.notes && (
          <p className="mt-4 max-w-[70ch] border-t border-line pt-4 whitespace-pre-line">{booking.notes}</p>
        )}
      </section>

      {open && (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="mb-3 text-xl font-bold">Price and payment</h2>
          {money.priced ? (
            <>
              <p className="text-3xl font-bold tabular-nums">
                {money.remaining === 0 ? "All paid" : `${money.show(money.remaining)} left`}
              </p>
              <div className="my-3 h-2 overflow-hidden rounded-full bg-field-strong">
                <div className="h-full rounded-full bg-good" style={{ width: `${money.percent}%` }} />
              </div>
              <p className="text-muted">
                {money.show(money.paid)} of {money.show(money.total)} paid
              </p>
              {booking.payments.length > 0 && (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {booking.payments.map((payment) => (
                    <li key={payment.id} className="flex flex-wrap items-baseline justify-between gap-x-5 py-3">
                      <span>
                        <Link href={`/receipt/${payment.receiptToken}`} className="link">
                          {receiptCode(payment.receiptNumber)}
                        </Link>
                        <span className="text-muted">
                          , {shortDate(payment.createdAt)}, {paymentMethodLabel(payment.provider)}
                        </span>
                        {payment.note && <span className="block text-muted">{payment.note}</span>}
                      </span>
                      <span className="font-bold tabular-nums">{money.show(payment.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {money.remaining > 0 && (
                <div className="mt-5">
                  <p className="field-label">The link they pay on</p>
                  <CopyLink link={payLink} label="Payment link" />
                  {phone && (
                    <a
                      href={whatsappLinkTo(phone, askToPay)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link mt-2 inline-flex min-h-11 items-center gap-2"
                    >
                      <WhatsAppIcon size={18} />
                      Send the link on WhatsApp
                    </a>
                  )}
                </div>
              )}
            </>
          ) : (
            <PriceForm id={id} currency={booking.currency} suggested={suggested} />
          )}

          {money.naira && (!money.priced || money.remaining > 0) && (
            <details className="mt-5 border-t border-line pt-3">
              <summary className="link w-fit cursor-pointer py-2">Record a payment they made another way</summary>
              <p className="mt-2 mb-5 max-w-[62ch] text-muted">
                For a bank transfer or cash. It counts as paid from then on, and the client gets a receipt.
              </p>
              <RecordPaymentForm
                id={id}
                priced={money.priced}
                remaining={money.remaining / 100}
                remainingLabel={money.show(money.remaining)}
                percentLeft={money.total ? Math.floor((money.remaining / money.total) * 10000) / 100 : 100}
              />
            </details>
          )}
        </section>
      )}

      {account && (booking.status === "CONFIRMED" || booking.status === "COMPLETED") && (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">Their project</h2>
          {projects.length > 0 ? (
            <ul className="mt-2">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link href={`/admin/portfolio/${project.id}/edit`} className="link inline-flex min-h-11 items-center">
                    {project.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted">Ready to build? Then {first} can follow it in their account.</p>
          )}
          <StartProject
            clientUserId={account}
            name={[booking.client?.organization, booking.serviceInterest].filter(Boolean).join(": ")}
          />
        </section>
      )}

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-3 text-xl font-bold">Files</h2>
        {booking.files.length > 0 && (
          <ul className="mb-4">
            {booking.files.map((file) => (
              <li key={file.id} className="text-muted">
                <a
                  href={toDownloadUrl(file.url, file.fileName)}
                  className="link inline-flex min-h-11 items-center break-all"
                >
                  {file.fileName}
                </a>
                , from {file.uploadedByRole === "CLIENT" ? "the client" : "us"}
              </li>
            ))}
          </ul>
        )}
        <AttachFile action={uploadBookingFile} fields={{ bookingId: id }} />
      </section>

      <details className="px-1">
        <summary className="link w-fit cursor-pointer py-2">Decline, undo or delete</summary>
        <div className="mt-3 flex flex-wrap gap-3">
          {booking.status === "PENDING" && (
            <form action={updateBookingStatus}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value="REJECTED" />
              <ConfirmSubmit
                message={`Decline this booking? ${first} is not told by email, so write to them as well.`}
                className="btn btn-line btn-sm"
              >
                Decline the booking
              </ConfirmSubmit>
            </form>
          )}
          {money.naira && money.paid > 0 && (
            <>
              <form action={removeBookingPayment}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="mode" value="reset" />
                <ConfirmSubmit
                  message="Remove every payment on this booking? The price stays and it shows as unpaid. Partner commission on these payments goes too. You cannot undo this."
                  className="btn btn-line btn-sm"
                >
                  Remove the payments
                </ConfirmSubmit>
              </form>
              <form action={removeBookingPayment}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="mode" value="remove" />
                <ConfirmSubmit
                  message="Remove the payments and the price? The booking waits to be confirmed again. Partner commission on these payments goes too. You cannot undo this."
                  className="btn btn-line btn-sm"
                >
                  Remove the payments and the price
                </ConfirmSubmit>
              </form>
            </>
          )}
          <DeleteBookingButton bookingId={id} name={booking.fullName} />
        </div>
      </details>
    </div>
  );
}
