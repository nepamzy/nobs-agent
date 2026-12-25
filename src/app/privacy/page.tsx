import { PageHeader } from "@/components/page-header";
import { pageMeta } from "@/lib/page-meta";
import { getServerLanguage, translateList } from "@/lib/translate-content";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description: "How NOBS AGENT collects, uses, and protects your information.",
  path: "/privacy",
});

const sections = [
  {
    heading: "1. Information we collect",
    body: "When you message us, leave your WhatsApp number, use the project planner, request a booking, or use the client portal, we collect information you provide directly: your name, email address, phone number, organization, and any project details you share. If you make a payment, our payment providers (Paystack or Flutterwave) process your payment details directly, we never store full card numbers on our own servers.",
  },
  {
    heading: "2. How we use it",
    body: "We use the information you provide to respond to inquiries, deliver contracted work, process payments, send project updates, and, where you've opted in, send occasional updates about our services. We do not sell your information to third parties.",
  },
  {
    heading: "3. Data storage & security",
    body: "Data is stored in a PostgreSQL database with encrypted connections, access restricted by role, and regular backups. Uploaded files are stored via Cloudinary or Supabase Storage under access-controlled buckets. Business details you submit or that relate to your account and projects, such as contact and booking details, job applications, payment records, project messages, testimonials and questions asked in the chat, are also passed securely to FLOWMINT, our business operations tool, so we can manage and follow up on them. We never send passwords, card numbers or sign-in codes.",
  },
  {
    heading: "4. Your rights",
    body: "You can request a copy of the data we hold about you, ask us to correct it, or ask us to delete it, subject to any records we're required to keep for invoicing or legal purposes. Contact us at the address below to make a request.",
  },
  {
    heading: "5. Website chat assistant",
    body: "When you ask the chat assistant on this site a question, we save your question and the assistant's reply so we can see what visitors want to know and improve our answers. We don't save your name, email address or IP address with it, so please don't type personal or sensitive details into the chat.",
  },
  {
    heading: "6. Cookies",
    body: "We use a small number of strictly necessary cookies to keep you signed in and remember basic preferences (like your chosen language or theme), these don't require consent since the site can't function properly without them. With your permission, given through the cookie banner shown on your first visit, we also use Google Analytics to understand anonymized traffic patterns, page views, general location, device type, nothing that identifies you personally. You can change your choice at any time by clearing your cookies and revisiting the site.",
  },
  {
    heading: "7. Contact",
    body: "Questions about this policy can be sent to nobsagent0@gmail.com.",
  },
];

// Legal content is deliberately live-translated rather than hand-written
// per language, this is dense text with real legal weight, and a quick
// hand translation carries more risk of a subtle but meaningful
// inaccuracy than anywhere else on the site. The live-translation
// mechanism already used for blog and portfolio content is the more
// honest choice here, not a shortcut.
export default async function PrivacyPage() {
  const language = await getServerLanguage();
  const headings = await translateList(sections.map((s) => s.heading), language);
  const bodies = await translateList(sections.map((s) => s.body), language);
  const title = (await translateList(["Privacy Policy"], language))[0];
  const lastUpdated = (await translateList(["Last updated: December 25, 2026"], language))[0];

  return (
    <>
      <PageHeader title={title} lead={lastUpdated} />
      <div className="wrap section">
        <div className="max-w-[72ch] space-y-10 text-lg text-muted">
          {headings.map((heading, i) => (
            <section key={heading}>
              <h2 className="mb-2 text-xl font-bold text-fg">{heading}</h2>
              <p>{bodies[i]}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
