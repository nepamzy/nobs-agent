import {
  GOLD,
  GOLD_DARK,
  INK,
  SLATE,
  button,
  contactEmail,
  emailShell,
  esc,
  paragraph,
  sectionLabel,
  siteBase,
  whatsappUrl,
} from "@/lib/email-layout";

// The email a new client gets right after creating an account. It greets them
// by first name (and organisation if they gave one), says what happens next,
// and links straight to the three things they will want first. No prices, no
// promises about response times, nothing that is not true for every client.

function step(n: number, title: string, body: string) {
  return `
    <tr>
      <td width="40" valign="top" style="padding: 0 14px 18px 0;">
        <div style="width: 30px; height: 30px; line-height: 30px; border-radius: 15px; background: ${GOLD}; color: ${INK}; font-weight: bold; font-size: 14px; text-align: center; font-family: Arial, sans-serif;">${n}</div>
      </td>
      <td valign="top" style="padding: 0 0 18px 0; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: ${INK};">
        <strong style="font-size: 15px;">${title}</strong><br />
        <span style="color: ${SLATE};">${body}</span>
      </td>
    </tr>`;
}

export function buildClientWelcomeEmail({
  name,
  organization,
}: {
  name: string;
  organization?: string | null;
}): { subject: string; html: string; text: string } {
  const site = siteBase();
  const email = contactEmail();
  const wa = whatsappUrl();
  const first = name.trim().split(/\s+/)[0] || "there";
  const org = organization?.trim() || "";

  const bookingUrl = `${site}/booking`;
  const projectUrl = `${site}/dashboard/new-project`;
  const dashboardUrl = `${site}/dashboard`;

  const intro = org
    ? `Your NOBS AGENT account for <strong>${esc(org)}</strong> is ready.`
    : "Your NOBS AGENT account is ready.";

  const body = `
        <tr>
          <td style="padding: 30px 32px 8px;">
            ${paragraph(`Hi ${esc(first)}, thank you for joining us. ${intro}`)}
            ${paragraph(
              "We are a software and AI engineering company. We design and build the websites, portals and systems that schools, hospitals, hotels, dealerships and growing businesses run on, and we stay with you after launch.",
              24
            )}
            ${sectionLabel("How to get started")}
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              ${step(1, "Book a free consultation", "Tell us what you are building. We will talk it through and agree the scope together.")}
              ${step(2, "Or send your brief now", "Already know what you need? Start a project from your dashboard and we will pick it up from there.")}
              ${step(3, "Follow everything in one place", "Your dashboard shows your projects, payments, receipts and messages to us.")}
            </table>
            <div style="padding: 6px 0 22px;">
              ${button(bookingUrl, "Book a consultation")}
              ${button(projectUrl, "Start a project", false)}
              ${button(dashboardUrl, "Open my dashboard", false)}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 0 32px 8px;">
            <div style="background: #f7f2e7; border: 1px solid ${GOLD}55; border-radius: 8px; padding: 16px 18px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: ${INK};">
              <strong>What you can count on</strong><br />
              <span style="color: ${SLATE};">
                Once your project is paid in full, the code, domain and database are yours. Every payment you
                make comes with a numbered receipt you can open or download any time.
              </span>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 22px 32px 30px;">
            ${paragraph(
              `Questions? Just reply to this email${wa ? ` or message us on <a href="${wa}" style="color: ${GOLD_DARK};">WhatsApp</a>` : ""}. A real person reads it.`,
              6
            )}
            <p style="font-family: Georgia, serif; font-size: 15px; color: ${INK}; margin: 16px 0 0;">The NOBS AGENT team</p>
          </td>
        </tr>`;

  const html = emailShell({
    preheader: "Your account is ready. Here is how to get your project started.",
    title: `Welcome, ${esc(first)}.`,
    body,
    footerNote: "You are receiving this because an account was created with this email address on our website.",
  });

  const text = [
    `Welcome, ${first}.`,
    "",
    org ? `Your NOBS AGENT account for ${org} is ready.` : "Your NOBS AGENT account is ready.",
    "We are a software and AI engineering company. We design and build the websites, portals and systems",
    "that schools, hospitals, hotels, dealerships and growing businesses run on, and we stay with you after launch.",
    "",
    "How to get started",
    `1. Book a free consultation: ${bookingUrl}`,
    `2. Or send your brief now: ${projectUrl}`,
    `3. Follow everything in your dashboard: ${dashboardUrl}`,
    "",
    "Once your project is paid in full, the code, domain and database are yours. Every payment comes with a numbered receipt.",
    "",
    "Questions? Reply to this email" + (wa ? " or message us on WhatsApp:" : "."),
    ...(wa ? [wa] : []),
    "",
    "The NOBS AGENT team",
    `NOBS AGENT, Kaduna, Nigeria. ${email}`,
  ].join("\n");

  return { subject: `Welcome to NOBS AGENT, ${first}`, html, text };
}
