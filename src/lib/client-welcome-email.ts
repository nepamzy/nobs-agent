import { getSiteUrl } from "@/lib/env";

// The email a new client gets right after creating an account. It greets them
// by first name (and organisation if they gave one), says what happens next,
// and links straight to the three things they will want first. No prices, no
// promises about response times, nothing that is not true for every client.

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function contactEmail() {
  const value = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return value && value.trim() !== "" ? value.trim() : "nobsagent0@gmail.com";
}

// wa.me needs digits only. Returns null when no usable number is configured.
function whatsappUrl() {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

const GOLD = "#e4b343";
const GOLD_DARK = "#a5822f";
const INK = "#12151d";
const SLATE = "#5b6272";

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

function button(href: string, label: string, solid = true) {
  const style = solid
    ? `background: ${GOLD}; color: ${INK}; border: 1px solid ${GOLD};`
    : `background: #ffffff; color: ${INK}; border: 1px solid ${INK}33;`;
  return `<a href="${href}" style="display: inline-block; ${style} font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; text-decoration: none; padding: 12px 22px; border-radius: 999px; margin: 0 8px 8px 0;">${label}</a>`;
}

export function buildClientWelcomeEmail({
  name,
  organization,
}: {
  name: string;
  organization?: string | null;
}): { subject: string; html: string; text: string } {
  const site = getSiteUrl().replace(/\/$/, "");
  const email = contactEmail();
  const wa = whatsappUrl();
  const first = name.trim().split(/\s+/)[0] || "there";
  const org = organization?.trim() || "";

  const bookingUrl = `${site}/booking`;
  const projectUrl = `${site}/dashboard/new-project`;
  const dashboardUrl = `${site}/dashboard`;
  const logoUrl = `${site}/icon-512.png`;

  const intro = org
    ? `Your NOBS AGENT account for <strong>${esc(org)}</strong> is ready.`
    : "Your NOBS AGENT account is ready.";

  const html = `<!doctype html>
<html>
<body style="margin: 0; padding: 0; background: #f4f1e8;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">
    Your account is ready. Here is how to get your project started.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #f4f1e8; padding: 24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width: 100%; max-width: 560px; background: #ffffff; border: 1px solid ${GOLD}55; border-radius: 10px; overflow: hidden;">
        <tr>
          <td style="background: ${INK}; padding: 26px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td valign="middle" style="padding-right: 12px;"><img src="${logoUrl}" alt="" width="36" height="36" style="display: block; border-radius: 8px;" /></td>
              <td valign="middle" style="font-family: Arial, sans-serif; font-size: 13px; letter-spacing: 3px; text-transform: uppercase; color: ${GOLD};">NOBS AGENT</td>
            </tr></table>
            <h1 style="font-family: Georgia, serif; font-size: 28px; line-height: 1.25; font-weight: normal; color: #ffffff; margin: 22px 0 6px;">Welcome, ${esc(first)}.</h1>
            <p style="font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: ${GOLD}; margin: 0;">Real systems, not templates.</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 30px 32px 8px;">
            <p style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.65; color: ${INK}; margin: 0 0 14px;">
              Hi ${esc(first)}, thank you for joining us. ${intro}
            </p>
            <p style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.65; color: ${INK}; margin: 0 0 24px;">
              We are a software and AI engineering company. We design and build the websites, portals and
              systems that schools, hospitals, hotels, dealerships and growing businesses run on, and we stay
              with you after launch.
            </p>
            <p style="font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: ${GOLD_DARK}; margin: 0 0 14px;">How to get started</p>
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
            <p style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.65; color: ${INK}; margin: 0 0 6px;">
              Questions? Just reply to this email${wa ? ` or message us on <a href="${wa}" style="color: ${GOLD_DARK};">WhatsApp</a>` : ""}. A real person reads it.
            </p>
            <p style="font-family: Georgia, serif; font-size: 15px; color: ${INK}; margin: 16px 0 0;">The NOBS AGENT team</p>
          </td>
        </tr>
        <tr>
          <td style="background: #faf8f2; border-top: 1px solid ${GOLD}33; padding: 16px 32px; font-family: Arial, sans-serif; font-size: 11px; line-height: 1.6; color: #8a8f9c;">
            NOBS AGENT · Kaduna, Nigeria · <a href="mailto:${email}" style="color: #8a8f9c;">${email}</a> · <a href="${site}" style="color: #8a8f9c;">${site.replace(/^https?:\/\//, "")}</a><br />
            You are receiving this because an account was created with this email address on our website.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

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
