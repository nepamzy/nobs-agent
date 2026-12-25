/**
 * Tells Google Analytics that something worth counting happened, so adverts can
 * be judged by the people who wrote to us and not only by visits. Does nothing
 * when Google Analytics is off or the visitor said no to cookies.
 */
export function countEvent(name: "generate_lead" | "contact", details: Record<string, string>) {
  (window as { gtag?: (...args: unknown[]) => void }).gtag?.("event", name, details);
}
