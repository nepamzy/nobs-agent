"use client";

import { confirmBookingWithDeposit, confirmInternationalBookingWithDeposit } from "@/app/admin/bookings/actions";
import { SavedForm } from "@/components/saved-form";

/** Sets the price of a booking. The client then gets the link to pay the first part. */
export function PriceForm({ id, currency, suggested }: { id: string; currency: string; suggested: number | null }) {
  const naira = currency === "NGN";
  return (
    <SavedForm
      action={naira ? confirmBookingWithDeposit : confirmInternationalBookingWithDeposit}
      button="Confirm and send the payment link"
      busy="Sending"
      done="Confirmed. The client has the payment link."
    >
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`price-${id}`} className="field-label">
            The price you agreed ({naira ? "₦" : currency})
          </label>
          <input
            id={`price-${id}`}
            name={naira ? "agreedAmountNaira" : "agreedAmountMajor"}
            type="number"
            inputMode="decimal"
            min={naira ? 1 : 0.01}
            step="0.01"
            required
            defaultValue={suggested ?? undefined}
            placeholder={naira ? "850000" : "2000"}
            className="input"
          />
        </div>
        <div>
          <label htmlFor={`first-${id}`} className="field-label">
            First part, in percent (45 or more)
          </label>
          <input
            id={`first-${id}`}
            name="depositPercentage"
            type="number"
            inputMode="numeric"
            min={45}
            max={100}
            defaultValue={45}
            required
            className="input"
          />
        </div>
      </div>
    </SavedForm>
  );
}
