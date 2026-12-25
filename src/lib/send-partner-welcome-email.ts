import { sendBrevoEmail } from "@/lib/brevo";
import { siteBase } from "@/lib/email-layout";
import { partnerChecklist, partnerWelcome } from "@/lib/partner-email";
import { generateReferralAgreementPdf } from "@/lib/referral-agreement-pdf";

// Shared by normal signup (src/app/partner/signup/actions.ts) and waitlist
// promotion (src/app/admin/partners/actions.ts) — same welcome email, same
// pre-signed agreement PDF, either way a partner account gets created.
// Effective Date on the agreement is always the real account-creation
// timestamp passed in as `createdAt`, never "today" — matters because this
// PDF can be regenerated later and must keep showing the same date it did
// on day one.
export async function sendPartnerWelcomeEmail(params: {
  name: string;
  email: string;
  phone: string;
  referralCode: string;
  createdAt: Date;
  fromWaitlist?: boolean;
}): Promise<void> {
  if (!process.env.BREVO_API_KEY) return;

  const pdfBytes = await generateReferralAgreementPdf({
    partnerName: params.name,
    partnerEmail: params.email,
    partnerPhone: params.phone,
    effectiveDate: params.createdAt,
  });
  const pdfBase64 = Buffer.from(pdfBytes).toString("base64");

  await sendBrevoEmail({
    to: [{ email: params.email, name: params.name }],
    ...partnerWelcome({
      partnerName: params.name,
      referralCode: params.referralCode,
      referralLink: `${siteBase()}/signup?ref=${params.referralCode}`,
      fromWaitlist: params.fromWaitlist,
    }),
    attachment: [{ name: "NOBS-Agent-Referral-Partner-Agreement.pdf", content: pdfBase64 }],
  });

  // Second, immediately following email — the onboarding checklist (sign
  // & return the agreement, what actually triggers commission, join the
  // channel, install the app). Kept as its own message rather than folded
  // into the welcome email above so each stays short and skimmable.
  await sendBrevoEmail({
    to: [{ email: params.email, name: params.name }],
    ...partnerChecklist({ partnerName: params.name }),
  });
}
