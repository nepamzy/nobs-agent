import { CLEAR, SLATE, button, emailShell, esc, paragraph } from "@/lib/email-layout";

/** The email someone asks for to see the bookings we made for their address. */
export function buildConfirmEmail({ name, confirmUrl }: { name: string; confirmUrl: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const first = name.trim().split(/\s+/)[0] || "there";

  const body = `
        <tr>
          <td style="padding: 30px 32px 28px;">
            ${paragraph(`Hi ${esc(first)}, open this link to show us this email is yours. Your page will then also show the bookings and payments we have under it.`, 22)}
            <div style="padding: 0 0 18px;">
              ${button(esc(confirmUrl), "This is my email")}
              ${CLEAR}
            </div>
            <p style="font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; color: ${SLATE}; margin: 0;">The link works for 14 days. If you did not ask for it, do nothing.</p>
          </td>
        </tr>`;

  return {
    subject: "Confirm your email",
    html: emailShell({
      preheader: "One tap, and your page shows everything we have for you.",
      title: "Is this your email?",
      body,
      footerNote: "You are receiving this because someone signed in on our website asked for it with this email address.",
    }),
    text: [
      `Hi ${first},`,
      "",
      "Open this link to show us this email is yours. Your page will then also show the bookings and payments we have under it.",
      confirmUrl,
      "",
      "The link works for 14 days. If you did not ask for it, do nothing.",
    ].join("\n"),
  };
}
