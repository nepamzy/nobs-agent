import { GOLD_DARK, SLATE, CLEAR, button, emailShell, esc, paragraph, whatsappUrl } from "@/lib/email-layout";

/** The email with the link to choose a new password. */
export function buildPasswordResetEmail({ name, resetUrl }: { name: string; resetUrl: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const first = name.trim().split(/\s+/)[0] || "there";
  const wa = whatsappUrl();

  const body = `
        <tr>
          <td style="padding: 30px 32px 28px;">
            ${paragraph(`Hi ${esc(first)}, someone asked to change the password of your NOBS AGENT account. If that was you, choose a new one here. The link works for one hour and only once.`, 22)}
            <div style="padding: 0 0 18px;">
              ${button(resetUrl, "Choose a new password")}
              ${CLEAR}
            </div>
            <p style="font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; color: ${SLATE}; margin: 0 0 14px;">If the button does not open, copy this address into your browser:<br /><a href="${resetUrl}" style="color: ${GOLD_DARK}; word-break: break-all;">${esc(resetUrl)}</a></p>
            <p style="font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; color: ${SLATE}; margin: 0;">If it was not you, do nothing. Your password stays as it is.</p>
          </td>
        </tr>`;

  return {
    subject: "Choose a new password",
    html: emailShell({
      preheader: "The link works for one hour.",
      title: "Choose a new password",
      body,
      footerNote: "You are receiving this because a new password was requested for this email address on our website.",
    }),
    text: [
      `Hi ${first},`,
      "",
      "Someone asked to change the password of your NOBS AGENT account. If that was you, open this link to choose a new one.",
      "It works for one hour and only once:",
      resetUrl,
      "",
      "If it was not you, do nothing. Your password stays as it is.",
      ...(wa ? ["", `Questions? Message us on WhatsApp: ${wa}`] : []),
      "",
      "The NOBS AGENT team",
    ].join("\n"),
  };
}
