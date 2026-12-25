import { clockIn } from "@/lib/dates";

// Call times are always Nigerian time. The form sends the day and hour the
// visitor picked, and that exact clock time is stored and shown back (kept as
// if it were UTC). Nigeria is one hour ahead of UTC all year.
const AHEAD_MS = 60 * 60 * 1000;

/** What a clock in Nigeria shows now, in the same form as the saved bookings. */
export function nowInNigeria(): Date {
  return new Date(Date.now() + AHEAD_MS);
}

/** Today's date in Nigeria, as 2026-12-25. */
export function todayInNigeria(): string {
  return nowInNigeria().toISOString().slice(0, 10);
}

/** The real moment behind a saved call time, for showing it on another country's clock. */
export function momentOf(day: string, time: string): Date {
  return new Date(`${day}T${time}:00+01:00`);
}

/** "Monday 28 December 2026 at 4:00 pm", the time as the client picked it. */
export function callTime(when: Date | string, size: "long" | "short" = "long", locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: size,
    day: "numeric",
    month: size,
    year: "numeric",
    ...clockIn(locale),
    timeZone: "UTC",
  }).format(new Date(when));
}
