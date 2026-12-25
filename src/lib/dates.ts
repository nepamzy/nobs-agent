/** The way a language writes dates. English the Nigerian way: 25 Dec 2026, 4:00 pm. */
export const localeOf = (language: string) => (language === "en" ? "en-GB" : language);

/** Am and pm in English. Other languages use the clock they are used to. */
export const clockIn = (locale: string): Intl.DateTimeFormatOptions => ({
  hour: "numeric",
  minute: "2-digit",
  hour12: locale === "en-GB" ? true : undefined,
});

/** 14 May 2026. The same in every time zone, for dates without a time. */
export function longDate(iso: Date | string, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}

// When something happened, on a Nigerian clock wherever the server runs.
// Booked call times are different: see src/lib/nigeria-time.ts.

/** 25 Dec 2026 */
export function shortDate(when: Date | string, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(when));
}

/** 25 Dec 2026, 5:54 pm */
export function dayAndTime(when: Date | string, locale = "en-GB"): string {
  const time = new Intl.DateTimeFormat(locale, { ...clockIn(locale), timeZone: "Africa/Lagos" }).format(new Date(when));
  return `${shortDate(when, locale)}${locale === "ar" ? "،" : ","} ${time}`;
}
