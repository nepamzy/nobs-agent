import { normalizeWhatsappNumber, readablePhone } from "@/lib/whatsapp-link";

/** Email and phone as set in the environment, ready to show and to link. */
export function contactDetails() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "nobsagent0@gmail.com";
  const rawPhone =
    process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "";
  const number = normalizeWhatsappNumber(rawPhone);
  return {
    email,
    phone: number ? readablePhone(rawPhone) : null,
    phoneHref: number ? `tel:+${number}` : undefined,
  };
}
