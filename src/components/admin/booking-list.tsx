"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

export type AdminBooking = {
  id: string;
  state: "new" | "confirmed" | "past";
  status: string;
  name: string;
  email: string;
  about: string;
  call: string;
  /** "₦382,500 of ₦850,000 paid" once a price is agreed. */
  money: string | null;
};

const tabs: { state: AdminBooking["state"]; label: string; empty: string }[] = [
  { state: "new", label: "To confirm", empty: "Nothing to confirm. We email you when someone books." },
  { state: "confirmed", label: "Confirmed", empty: "No confirmed bookings yet." },
  { state: "past", label: "Done or declined", empty: "Nothing here yet." },
];

export function BookingList({ bookings }: { bookings: AdminBooking[] }) {
  const [open, setOpen] = useState<AdminBooking["state"]>("new");
  const [query, setQuery] = useState("");

  const words = query.trim().toLowerCase();
  const found = words
    ? bookings.filter((b) => `${b.name} ${b.email} ${b.about}`.toLowerCase().includes(words))
    : bookings;
  const tab = tabs.find((t) => t.state === open)!;
  const shown = found.filter((b) => b.state === open);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.state}
            type="button"
            onClick={() => setOpen(t.state)}
            aria-current={t.state === open ? "true" : undefined}
            className="chip"
          >
            {t.label} ({found.filter((b) => b.state === t.state).length})
          </button>
        ))}
      </div>

      <div className="relative max-w-xl">
        <Search size={20} aria-hidden="true" className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="A name, an email or a package"
          aria-label="Search bookings"
          className="input ps-12"
        />
      </div>

      {shown.length === 0 && <p className="text-muted">{words ? "Nothing here matches that." : tab.empty}</p>}

      {shown.length > 0 && (
        <ul className="glass divide-y divide-line rounded-2xl">
          {shown.map((booking) => (
            <li key={booking.id}>
              <Link href={`/admin/bookings/${booking.id}`} className="group flex items-center gap-4 px-5 py-4 sm:px-6">
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold group-hover:underline">{booking.name}</span>
                  <span className="block text-muted">{booking.about}</span>
                  <span className="block text-muted">{booking.call}</span>
                  {booking.state === "past" && <span className="block font-semibold">{booking.status}</span>}
                  {booking.money && <span className="block font-semibold">{booking.money}</span>}
                </span>
                {booking.state === "new" && <span className="chip hidden shrink-0 sm:inline-flex">Set the price</span>}
                <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
