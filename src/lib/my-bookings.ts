import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Which bookings an account may see: the ones it made, the ones attached to
 * its client record, and the ones we made for its email. The last kind only
 * counts once the email is confirmed, because anyone can sign up with any
 * address (see src/app/confirm-email/route.ts).
 */
export async function bookingsFor(userId: string): Promise<{
  where: Prisma.BookingWhereInput;
  /** Bookings under this email that stay hidden until it is confirmed. */
  hidden: Prisma.BookingWhereInput | null;
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, emailConfirmedAt: true, client: { select: { id: true } } },
  });
  if (!user) return { where: { userId }, hidden: null };

  const own: Prisma.BookingWhereInput = {
    OR: [{ userId }, ...(user.client ? [{ clientId: user.client.id }] : [])],
  };
  const byEmail: Prisma.BookingWhereInput = { email: { equals: user.email, mode: "insensitive" } };

  return user.emailConfirmedAt
    ? { where: { OR: [own, byEmail] }, hidden: null }
    : { where: own, hidden: { AND: [byEmail, { NOT: own }] } };
}

export async function mayOpenBooking(userId: string, bookingId: string): Promise<boolean> {
  const { where } = await bookingsFor(userId);
  return (await prisma.booking.count({ where: { AND: [{ id: bookingId }, where] } })) > 0;
}

/**
 * The account to tell about a booking: the one it belongs to, or the one that
 * confirmed the booking's email as its own.
 */
export async function accountOf(booking: { userId: string | null; email: string }): Promise<string | null> {
  if (booking.userId) return booking.userId;
  const user = await prisma.user.findFirst({
    where: { email: { equals: booking.email, mode: "insensitive" }, emailConfirmedAt: { not: null }, deletedAt: null },
    select: { id: true },
  });
  return user?.id ?? null;
}
