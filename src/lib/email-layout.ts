import { getSiteUrl } from "@/lib/env";

// Shared look for the emails sent to clients: dark NOBS AGENT header, white
// body, gold buttons, small footer. Table-based with inline styles because
// that is what email clients render reliably.

export const GOLD = "#e4b343";
export const GOLD_DARK = "#a5822f";
export const INK = "#12151d";
export const SLATE = "#5b6272";

export function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function contactEmail() {
  const value = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return value && value.trim() !== "" ? value.trim() : "nobsagent0@gmail.com";
}

// wa.me needs digits only. Returns null when no usable number is configured.
export function whatsappUrl() {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

export function siteBase() {
  return getSiteUrl().replace(/\/$/, "");
}

// A button whose colour lives on a table cell (bgcolor + background-color),
// because many mail apps and senders drop colours set on a link, or the
// `background` shorthand. The text and border stay on the link.
export function button(href: string, label: string, solid = true) {
  const fill = solid ? GOLD : "#ffffff";
  const border = solid ? GOLD : `${INK}33`;
  return `<table role="presentation" align="left" cellpadding="0" cellspacing="0" style="margin: 0 8px 8px 0;"><tr><td bgcolor="${fill}" style="background-color: ${fill}; border: 1px solid ${border}; border-radius: 999px;"><a href="${href}" style="display: block; color: ${INK}; font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; text-decoration: none; padding: 12px 22px;">${label}</a></td></tr></table>`;
}

// Clears the floated buttons above so the next block starts below them.
export const CLEAR = `<div style="clear: both; line-height: 0; font-size: 0;">&nbsp;</div>`;

// A numbered gold circle, built as a table cell so the colour survives.
export function badge(n: number, size = 30) {
  return `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="${size}" height="${size}" align="center" valign="middle" bgcolor="${GOLD}" style="background-color: ${GOLD}; border-radius: ${size / 2}px; width: ${size}px; height: ${size}px; color: ${INK}; font-weight: bold; font-size: 14px; font-family: Arial, sans-serif; text-align: center;">${n}</td></tr></table>`;
}

// A cream, gold-edged panel around some HTML.
export function panel(innerHtml: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="#f7f2e7" style="background-color: #f7f2e7; border: 1px solid ${GOLD}55; border-radius: 8px; padding: 16px 18px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: ${INK};">${innerHtml}</td></tr></table>`;
}

export function paragraph(html: string, bottom = 14) {
  return `<p style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.65; color: ${INK}; margin: 0 0 ${bottom}px;">${html}</p>`;
}

export function sectionLabel(text: string) {
  return `<p style="font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: ${GOLD_DARK}; margin: 0 0 14px;">${text}</p>`;
}

export function emailShell({
  preheader,
  title,
  tagline = "Real systems, not templates.",
  body,
  footerNote,
}: {
  preheader: string;
  title: string;
  tagline?: string;
  // Rows for the white area, already HTML (each a <tr>).
  body: string;
  footerNote: string;
}) {
  const site = siteBase();
  const email = contactEmail();
  const logoUrl = `${site}/icon-512.png`;

  return `<!doctype html>
<html>
<body bgcolor="#f4f1e8" style="margin: 0; padding: 0; background-color: #f4f1e8;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">${esc(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f1e8" style="background-color: #f4f1e8; padding: 24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="width: 100%; max-width: 560px; background-color: #ffffff; border: 1px solid ${GOLD}55; border-radius: 10px; overflow: hidden;">
        <tr>
          <td bgcolor="${INK}" style="background-color: ${INK}; padding: 26px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td valign="middle" style="padding-right: 12px;"><img src="${logoUrl}" alt="" width="36" height="36" style="display: block; border-radius: 8px;" /></td>
              <td valign="middle" style="font-family: Arial, sans-serif; font-size: 13px; letter-spacing: 3px; text-transform: uppercase; color: ${GOLD};">NOBS AGENT</td>
            </tr></table>
            <h1 style="font-family: Georgia, serif; font-size: 28px; line-height: 1.25; font-weight: normal; color: #ffffff; margin: 22px 0 6px;">${title}</h1>
            <p style="font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: ${GOLD}; margin: 0;">${esc(tagline)}</p>
          </td>
        </tr>
        ${body}
        <tr>
          <td bgcolor="#faf8f2" style="background-color: #faf8f2; border-top: 1px solid ${GOLD}33; padding: 16px 32px; font-family: Arial, sans-serif; font-size: 11px; line-height: 1.6; color: #8a8f9c;">
            NOBS AGENT · Kaduna, Nigeria · <a href="mailto:${email}" style="color: #8a8f9c;">${email}</a> · <a href="${site}" style="color: #8a8f9c;">${site.replace(/^https?:\/\//, "")}</a><br />
            ${esc(footerNote)}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
