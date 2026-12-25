import { ContactContent } from "@/components/sections/contact-content";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Contact us",
  description: "Reach NOBS AGENT on WhatsApp, by phone, by email or with a short form. No account needed. We reply within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactContent />;
}
