import {
  budgetOptionsForService,
  isAiAutomationService,
  isFixedRecurringRate,
  recurringUnitFor,
} from "@/lib/booking-budget-options";
import { BOOKING_CURRENCIES, type BookingCurrencyCode } from "@/lib/booking-currencies";
import { internationalFloorPrices } from "@/lib/data/pricing-international";
import { convertAmount } from "@/lib/exchange-rates";

/** Last choice in the budget list: it opens a box to write one's own. */
export const OTHER_BUDGET = "Other, I’ll write it";

function round(amount: number): number {
  const step = amount >= 50_000 ? 5_000 : amount >= 10_000 ? 1_000 : amount >= 2_000 ? 500 : 100;
  return Math.round(amount / step) * step;
}

// The budgets offered for a package in a currency. In Naira they come from
// booking-budget-options.ts. In other currencies they are bands above that
// package's own floor outside Nigeria. Two cases have a single answer and no
// "Other": AI work, which is always agreed on the call, and a monthly or
// yearly rate, which is one fixed number.
// Returns nothing while the exchange rates are still loading.
export function budgetChoices(
  service: string,
  currency: BookingCurrencyCode,
  rates: Record<string, number> | null,
): string[] {
  if (!service) return [];
  if (isAiAutomationService(service)) return budgetOptionsForService(service);

  if (currency === "NGN") {
    const options = budgetOptionsForService(service);
    return isFixedRecurringRate(service) ? options : [...options, OTHER_BUDGET];
  }

  const floorUsd = internationalFloorPrices[service];
  if (floorUsd === undefined) return ["To be quoted after your call", OTHER_BUDGET];
  if (!rates) return [];

  const symbol = BOOKING_CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency;
  const money = (n: number) => `${symbol} ${n.toLocaleString("en-US")}`;
  const floor = Math.round(convertAmount(floorUsd, "USD", currency, rates));

  const unit = recurringUnitFor(service);
  if (unit) return [`${money(floor)}${unit}`];

  const [low, middle, high] = [floor * (4 / 3), floor * (10 / 3), floor * 5].map(round);
  return [
    "Not sure yet",
    `${money(floor)} – ${money(low)}`,
    `${money(low)} – ${money(middle)}`,
    `${money(middle)} – ${money(high)}`,
    OTHER_BUDGET,
  ];
}
