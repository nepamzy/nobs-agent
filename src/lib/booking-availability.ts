import type { BookingStatus } from "@prisma/client";
import { nowInNigeria } from "@/lib/nigeria-time";
import { prisma } from "@/lib/prisma";

const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;
export const MAX_BOOKINGS_PER_DAY = 8;

// A booking holds its time until it is turned down or cancelled.
const ACTIVE_STATUSES: BookingStatus[] = ["PENDING", "CONFIRMED"];

async function callsOn(day: string): Promise<Date[]> {
  const start = new Date(`${day}T00:00:00Z`);
  const bookings = await prisma.booking.findMany({
    where: {
      scheduledFor: { gte: start, lt: new Date(start.getTime() + ONE_DAY_MS) },
      status: { in: ACTIVE_STATUSES },
    },
    select: { scheduledFor: true },
  });
  return bookings.map((b) => b.scheduledFor);
}

/** The times already booked on a day. Only times: who booked them is nobody else's business. */
export async function takenTimes(day: string): Promise<{ full: boolean; taken: string[] }> {
  const calls = await callsOn(day);
  return {
    full: calls.length >= MAX_BOOKINGS_PER_DAY,
    taken: calls.map((c) => c.toISOString().slice(11, 16)),
  };
}

export async function checkBookingAvailability(
  scheduledFor: Date
): Promise<{ ok: true } | { ok: false; error: string; field: "day" | "time" }> {
  if (scheduledFor <= nowInNigeria()) {
    return { ok: false, error: "That time has passed. Pick a later one.", field: "day" };
  }

  const calls = await callsOn(scheduledFor.toISOString().slice(0, 10));
  if (calls.length >= MAX_BOOKINGS_PER_DAY) {
    return { ok: false, error: "That day is fully booked. Pick another day.", field: "day" };
  }
  if (calls.some((c) => Math.abs(c.getTime() - scheduledFor.getTime()) < ONE_HOUR_MS)) {
    return { ok: false, error: "Someone has just booked that time. Pick another one.", field: "time" };
  }
  return { ok: true };
}
