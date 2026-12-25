import "server-only";
import { internationalFloorPrices } from "@/lib/data/pricing-international";
import { convertAmount, getExchangeRates } from "@/lib/exchange-rates";

/**
 * For a client abroad the price field starts at our lowest price for the
 * package, in their currency. Null for naira, and when there is no rate.
 */
export async function suggestedPrice(currency: string, service: string): Promise<number | null> {
  const dollars = internationalFloorPrices[service];
  if (currency === "NGN" || dollars === undefined) return null;
  const { rates } = await getExchangeRates();
  const amount = convertAmount(dollars, "USD", currency, rates);
  return amount === null ? null : Math.round(amount * 100) / 100;
}
