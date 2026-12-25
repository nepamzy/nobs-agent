// Click-to-chat links. WhatsApp needs the full international number in digits
// only, but people write Nigerian numbers as 0703..., so 07031167768,
// 7031167768, +234 703 116 7768 and 2347031167768 all have to end up the same.
export function normalizeWhatsappNumber(raw: string | null | undefined): string | null {
  const text = (raw ?? "").trim();
  let digits = text.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (!text.startsWith("+") && /^[789][01]\d{8}$/.test(digits)) digits = `234${digits}`;
  if (digits.startsWith("2340")) digits = `234${digits.slice(4)}`;
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
}

/** A chat link to any number, or null when the number can't be used. */
export function whatsappLinkTo(rawNumber: string | null | undefined, message?: string): string | null {
  const number = normalizeWhatsappNumber(rawNumber);
  if (!number) return null;
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** A chat with this number with the message ready. Without a number, WhatsApp asks whom to send it to. */
export function whatsappShare(rawNumber: string | null | undefined, message: string): string {
  return whatsappLinkTo(rawNumber, message) ?? `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/** NOBS AGENT's own chat link, or null when no number is configured. */
export function whatsappLink(message?: string): string | null {
  return whatsappLinkTo(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, message);
}

/** 07031167768 as people here read it: 0703 116 7768. Other numbers are left alone. */
export function readablePhone(raw: string): string {
  const number = normalizeWhatsappNumber(raw);
  if (!number?.startsWith("234") || number.length !== 13) return raw;
  return `0${number.slice(3, 6)} ${number.slice(6, 9)} ${number.slice(9)}`;
}
