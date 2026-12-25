"use client";

import { useState } from "react";
import { authorizeBookingPayment } from "@/app/admin/bookings/actions";
import { SavedForm } from "@/components/saved-form";

/** For money that reached us outside the website. The client gets a receipt for it. */
export function RecordPaymentForm({
  id,
  priced,
  remaining,
  remainingLabel,
  percentLeft,
}: {
  id: string;
  priced: boolean;
  /** In naira. */
  remaining: number;
  remainingLabel: string;
  percentLeft: number;
}) {
  const [mode, setMode] = useState<"amount" | "percentage">("amount");
  const amount = mode === "amount";

  return (
    <SavedForm
      action={authorizeBookingPayment}
      button="Record the payment"
      busy="Saving"
      done="Recorded. The client gets a receipt by email."
      look="btn-line"
    >
      <input type="hidden" name="id" value={id} />
      {!priced && (
        <div>
          <label htmlFor="payment-total" className="field-label">
            Price of the whole project (₦)
          </label>
          <input
            id="payment-total"
            name="agreedAmountNaira"
            type="number"
            inputMode="decimal"
            min={1}
            step="0.01"
            required
            placeholder="850000"
            className="input"
          />
        </div>
      )}
      <fieldset>
        <legend className="field-label">What they paid</legend>
        <div className="mb-3 flex flex-wrap gap-2">
          {(["amount", "percentage"] as const).map((choice) => (
            <label key={choice} className="chip relative cursor-pointer">
              <input
                type="radio"
                name="mode"
                value={choice}
                checked={mode === choice}
                onChange={() => setMode(choice)}
                className="sr-only"
              />
              {choice === "amount" ? "An amount (₦)" : "A percentage"}
            </label>
          ))}
        </div>
        <input
          key={mode}
          name="value"
          type="number"
          inputMode="decimal"
          aria-label={amount ? "Amount in naira" : "Percentage of the price"}
          min={amount ? 1 : 0.01}
          max={priced ? (amount ? remaining : percentLeft) : amount ? undefined : 100}
          step="0.01"
          required
          className="input"
        />
        {priced && (
          <p className="mt-1 text-muted">
            {remainingLabel} is left, which is {percentLeft}%.
          </p>
        )}
      </fieldset>
      <div>
        <label htmlFor="payment-note" className="field-label">
          Note for ourselves (optional)
        </label>
        <input
          id="payment-note"
          name="note"
          maxLength={1000}
          placeholder="Bank transfer, GTBank, 21 Dec"
          className="input"
        />
      </div>
    </SavedForm>
  );
}
