import "server-only";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { BookingForm } from "@/components/booking-form";
import { services } from "@/lib/booking-budget-options";
import { packageGroups } from "@/lib/data/packages";
import { getExchangeRates } from "@/lib/exchange-rates";
import { todayInNigeria } from "@/lib/nigeria-time";

/** The booking form with what the server already knows about the visitor. */
export async function ReadyBookingForm({ service, notes }: { service?: string; notes?: string }) {
  const [session, visitor, { rates }] = await Promise.all([auth(), headers(), getExchangeRates()]);
  const country = visitor.get("x-vercel-ip-country");
  // Staff book on behalf of clients, so their own name is not filled in.
  const person = session?.user.role === "CLIENT" ? session.user : null;

  return (
    <BookingForm
      today={todayInNigeria()}
      groups={packageGroups.map((g) => ({ title: g.title, names: g.packages.map((p) => p.name) }))}
      nigerian={!country || country === "NG"}
      rates={rates}
      start={{
        service: service && services.includes(service) ? service : "",
        notes: (notes ?? "").slice(0, 3000),
        name: person?.name ?? "",
        email: person?.email ?? "",
      }}
    />
  );
}
