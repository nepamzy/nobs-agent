"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { approvePaymentAction, linkClientAction, setPriceAction } from "@/app/admin/payments/actions";
import { SavedForm } from "@/components/saved-form";
import { readableAmount as money } from "@/lib/booking-currencies";
import { shortDate } from "@/lib/dates";
import { invoiceCode, paymentMethodLabel, receiptCode } from "@/lib/receipt-labels";

export type BoardPayment = { id: string; number: number; token: string; date: string; method: string; amount: number; note: string | null };
export type BoardBooking = {
  id: string;
  fullName: string;
  service: string;
  currency: string;
  agreedTotal: number | null;
  paid: number;
  clientId: string | null;
  clientName: string | null;
  invoiceNumber: number;
  invoiceToken: string;
  payments: BoardPayment[];
};
export type BoardClient = { id: string; name: string; organization: string | null };

function NairaField({ id, name, label, placeholder, required = true }: { id: string; name: string; label: string; placeholder: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={`${name}-${id}`} className="field-label">
        {label}
      </label>
      <input
        id={`${name}-${id}`}
        name={name}
        type="number"
        inputMode="decimal"
        min={1}
        step="0.01"
        required={required}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
}

/** Agree the price. The client gets the link to pay the first part. */
function Price({ id }: { id: string }) {
  return (
    <SavedForm action={setPriceAction} button="Save and send the payment link" busy="Sending" done="Sent to the client.">
      <input type="hidden" name="id" value={id} />
      <h3 className="text-lg font-bold">Agree the price</h3>
      <NairaField id={id} name="agreedAmountNaira" label="Price of the whole project (₦)" placeholder="450000" />
      <div>
        <label htmlFor={`first-${id}`} className="field-label">
          First part, in percent (45 or more)
        </label>
        <input id={`first-${id}`} name="depositPercentage" type="number" min={45} max={100} defaultValue={45} required className="input" />
      </div>
    </SavedForm>
  );
}

/** Money that already arrived by transfer or in cash. */
function Received({ booking }: { booking: BoardBooking }) {
  const priced = booking.agreedTotal !== null;
  const left = priced ? Math.max(0, booking.agreedTotal! - booking.paid) : 0;
  return (
    <SavedForm
      action={approvePaymentAction}
      button="Record the payment"
      busy="Saving"
      done="Recorded. The client gets a receipt by email."
      look={priced ? "btn-action" : "btn-line"}
      clear
    >
      <input type="hidden" name="id" value={booking.id} />
      <h3 className="text-lg font-bold">{priced ? "Record a payment" : "Or record money you already have"}</h3>
      {!priced && (
        <NairaField id={`${booking.id}-r`} name="agreedAmountNaira" label="Price of the whole project (₦)" placeholder="450000" />
      )}
      <NairaField
        id={booking.id}
        name="amountNaira"
        label={priced ? `What they paid (₦), up to ${money(left, booking.currency)}` : "What they paid (₦)"}
        placeholder="200000"
      />
      <div>
        <label htmlFor={`note-${booking.id}`} className="field-label">
          Note for ourselves (optional)
        </label>
        <input id={`note-${booking.id}`} name="note" maxLength={1000} placeholder="Bank transfer, GTBank, 21 Dec" className="input" />
      </div>
    </SavedForm>
  );
}

function WhoseBooking({ booking, clients }: { booking: BoardBooking; clients: BoardClient[] }) {
  return (
    <SavedForm action={linkClientAction} button="Save the client" busy="Saving" done="Saved." look="btn-line">
      <input type="hidden" name="id" value={booking.id} />
      <div>
        <label htmlFor={`client-${booking.id}`} className="field-label">
          Which client is this?
        </label>
        <select key={booking.clientId} id={`client-${booking.id}`} name="clientId" defaultValue={booking.clientId ?? ""} className="input">
          <option value="">Nobody yet</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.organization ? `${client.name}, ${client.organization}` : client.name}
            </option>
          ))}
        </select>
        <p className="mt-1 text-muted">The booking, invoice and receipts then show on that client’s own page.</p>
      </div>
    </SavedForm>
  );
}

function Receipts({ booking }: { booking: BoardBooking }) {
  return (
    <ul>
      {booking.payments.map((payment) => (
        <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line py-3">
          <p className="min-w-0">
            <strong className="tabular-nums">{money(payment.amount, booking.currency)}</strong>{" "}
            <span className="text-muted">
              on {shortDate(payment.date)}, {paymentMethodLabel(payment.method)}
              {payment.note && `, ${payment.note}`}
            </span>
          </p>
          <p className="flex gap-5">
            <Link href={`/receipt/${payment.token}`} target="_blank" className="link inline-flex min-h-11 items-center">
              {receiptCode(payment.number)}
            </Link>
            <a href={`/receipt/${payment.token}/pdf`} className="link inline-flex min-h-11 items-center">
              PDF
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

function BookingCard({ booking, clients }: { booking: BoardBooking; clients: BoardClient[] }) {
  const total = booking.agreedTotal;
  const allPaid = total !== null && total > 0 && booking.paid >= total;
  // In state, so that the card stays open when a form saves and the page
  // loads again with the new numbers.
  const [open, setOpen] = useState(false);

  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="glass group rounded-2xl">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 sm:p-5">
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{booking.fullName}</span>
          <span className="block text-muted">{booking.service}</span>
          <span className={`block font-semibold ${allPaid ? "text-good" : ""}`}>
            {total === null
              ? "No price yet"
              : allPaid
                ? `${money(total, booking.currency)}, all paid`
                : `${money(booking.paid, booking.currency)} of ${money(total, booking.currency)} paid`}
          </span>
          {total !== null && total > 0 && !allPaid && (
            <span className="mt-2 block h-1.5 max-w-sm overflow-hidden rounded-e bg-field-strong">
              <span className="block h-full bg-action" style={{ width: `${(booking.paid / total) * 100}%` }} />
            </span>
          )}
        </span>
        <ChevronDown size={20} aria-hidden="true" className="shrink-0 text-muted group-open:rotate-180" />
      </summary>

      <div className="grid gap-7 border-t border-line p-4 sm:p-5">
        {booking.currency === "NGN" ? (
          !allPaid && (
            <div className="grid gap-7 lg:grid-cols-2">
              {total === null && <Price id={booking.id} />}
              <Received booking={booking} />
            </div>
          )
        ) : (
          <p className="text-muted">
            This one is in {booking.currency}. Set its price on{" "}
            <Link href={`/admin/bookings/${booking.id}`} className="link">
              the page of the booking
            </Link>
            .
          </p>
        )}
        {booking.payments.length > 0 && <Receipts booking={booking} />}
        <WhoseBooking booking={booking} clients={clients} />
        <p className="flex flex-wrap gap-x-6">
          <Link href={`/admin/bookings/${booking.id}`} className="link inline-flex min-h-11 items-center">
            Open the booking
          </Link>
          {total !== null && (
            <a href={`/invoice/${booking.invoiceToken}/pdf`} className="link inline-flex min-h-11 items-center">
              Invoice {invoiceCode(booking.invoiceNumber)} as PDF
            </a>
          )}
        </p>
      </div>
    </details>
  );
}

export function PaymentsBoard({ bookings, clients }: { bookings: BoardBooking[]; clients: BoardClient[] }) {
  // The order from when the page opened, so that a card does not jump away
  // from under your finger once its price is saved. New bookings come first.
  const [order] = useState(() => bookings.map((booking) => booking.id));
  const place = (booking: BoardBooking) => order.indexOf(booking.id);

  if (bookings.length === 0) {
    return <p className="text-muted">No bookings yet. The first one shows here as soon as someone books a call.</p>;
  }
  return (
    <div className="grid gap-3">
      {[...bookings].sort((a, b) => place(a) - place(b)).map((booking) => (
        <BookingCard key={booking.id} booking={booking} clients={clients} />
      ))}
    </div>
  );
}
