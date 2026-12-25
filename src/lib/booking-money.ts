import { readableAmount } from "@/lib/booking-currencies";

type Priced = {
  currency: string;
  agreedAmount: number | null;
  depositAmount: number | null;
  amountPaid: number;
  internationalAgreedAmount: number | null;
  internationalDepositAmount: number | null;
  internationalAmountPaid: number;
};

/**
 * What a booking costs and what is paid, in kobo, cents and so on. Naira
 * bookings use one set of fields. Any other currency has its own real price
 * and running total, set by an admin, never a conversion.
 */
export function moneyOf(booking: Priced) {
  const { currency } = booking;
  const naira = currency === "NGN";
  const total = (naira ? booking.agreedAmount : booking.internationalAgreedAmount) ?? 0;
  const deposit = (naira ? booking.depositAmount : booking.internationalDepositAmount) ?? 0;
  const paid = naira ? booking.amountPaid : booking.internationalAmountPaid;
  const remaining = Math.max(0, total - paid);
  return {
    currency,
    naira,
    total,
    deposit,
    paid,
    remaining,
    /** The price is agreed, so there is something to pay. */
    priced: total > 0 && deposit > 0,
    percent: total === 0 ? 0 : remaining === 0 ? 100 : Math.min(99, Math.round((paid / total) * 100)),
    show: (amount: number) => readableAmount(amount, currency),
  };
}
