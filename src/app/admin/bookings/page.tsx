import type { Metadata } from "next";
import type { BookingStatus } from "@prisma/client";
import { AddBookingForm } from "@/components/admin/add-booking-form";
import { BookingList, type AdminBooking } from "@/components/admin/booking-list";
import { moneyOf } from "@/lib/booking-money";
import { callTime } from "@/lib/nigeria-time";
import { bookingStatus, meetingName } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bookings" };

const states: Record<BookingStatus, AdminBooking["state"]> = {
  PENDING: "new",
  CONFIRMED: "confirmed",
  COMPLETED: "past",
  REJECTED: "past",
  CANCELLED: "past",
};

export default async function BookingsPage() {
  const [rows, clients] = await Promise.all([
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    // Clients who already have an account, to pick from when adding a booking.
    prisma.client.findMany({
      where: { userId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, name: true, organization: true, user: { select: { email: true } } },
    }),
  ]);

  const bookings: AdminBooking[] = rows.map((b) => {
    const money = moneyOf(b);
    return {
      id: b.id,
      state: states[b.status],
      status: bookingStatus[b.status],
      name: b.fullName,
      email: b.email,
      about: `${b.serviceInterest}, ${b.budgetRange}`,
      call: `${meetingName[b.meetingType] ?? b.meetingType}, ${callTime(b.scheduledFor)}`,
      money:
        money.total === 0
          ? null
          : money.remaining === 0
            ? `${money.show(money.total)}, all paid`
            : `${money.show(money.paid)} of ${money.show(money.total)} paid`,
    };
  });

  return (
    <div>
      <h1 className="display-md">Bookings</h1>
      <p className="mt-2 max-w-[62ch] text-muted">
        Calls people asked for on the website. Open one to set the price. The client then gets an email with the link
        to pay the first part.
      </p>
      <AddBookingForm
        clients={clients.map((c) => ({ id: c.id, name: c.name, organization: c.organization, email: c.user?.email ?? null }))}
      />
      <BookingList bookings={bookings} />
    </div>
  );
}
