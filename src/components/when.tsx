"use client";

import { dayAndTime, localeOf, longDate, shortDate } from "@/lib/dates";
import { useLanguage } from "@/lib/i18n/language-context";
import { callTime } from "@/lib/nigeria-time";

const ways = {
  day: shortDate,
  "day and time": dayAndTime,
  "long day": longDate,
  call: (at: Date | string, locale: string) => callTime(at, "long", locale),
  "short call": (at: Date | string, locale: string) => callTime(at, "short", locale),
};

/** A date, written the way the reader's language writes it. */
export function When({ at, as = "day" }: { at: Date | string; as?: keyof typeof ways }) {
  return <>{ways[as](at, localeOf(useLanguage().language))}</>;
}
