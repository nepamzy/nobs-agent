import { CLEAR, GOLD_DARK, SLATE, button, emailShell, esc, panel, paragraph, whatsappUrl } from "@/lib/email-layout";

/** The email with the price we agreed on and the way to pay the first part. */
export function buildPriceAgreedEmail({
  name,
  project,
  total,
  first,
  percentage,
  payUrl,
}: {
  name: string;
  project: string;
  /** Written out, with the currency. */
  total: string;
  first: string;
  percentage: number;
  payUrl: string;
}): { subject: string; html: string; text: string } {
  const hello = name.trim().split(/\s+/)[0] || "there";
  const wa = whatsappUrl();
  const row = (label: string, value: string) =>
    `<tr><td style="padding: 3px 0; color: ${SLATE};">${label}</td><td align="right" style="padding: 3px 0; font-weight: bold;">${esc(value)}</td></tr>`;

  const body = `
        <tr>
          <td style="padding: 30px 32px 28px;">
            ${paragraph(`Hi ${esc(hello)}, we agreed on the price for <strong>${esc(project)}</strong>. Once the first part is in, we start building.`, 18)}
            ${panel(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size: 15px;">
              ${row("The whole project", total)}
              ${row(`First part (${percentage}%)`, first)}
            </table>`)}
            <div style="padding: 22px 0 10px;">
              ${button(esc(payUrl), "Pay the first part")}
              ${CLEAR}
            </div>
            ${paragraph("You can pay more than the first part if you like. Every payment comes with a numbered receipt.", 14)}
            ${paragraph(
              `Is something not what we agreed? Reply to this email before you pay${wa ? `, or write to us on <a href="${wa}" style="color: ${GOLD_DARK};">WhatsApp</a>` : ""}.`,
              0,
            )}
          </td>
        </tr>`;

  return {
    subject: "Your project is confirmed. Next: the first payment",
    html: emailShell({
      preheader: `${first} starts the work.`,
      title: "Your project is confirmed",
      body,
      footerNote: "You are receiving this because you booked a project with us.",
    }),
    text: [
      `Hi ${hello},`,
      "",
      `We agreed on the price for ${project}. Once the first part is in, we start building.`,
      "",
      `The whole project: ${total}`,
      `First part (${percentage}%): ${first}`,
      "",
      `Pay the first part: ${payUrl}`,
      "",
      "You can pay more than the first part if you like. Every payment comes with a numbered receipt.",
      "",
      "Is something not what we agreed? Reply to this email before you pay.",
      ...(wa ? [`WhatsApp: ${wa}`] : []),
      "",
      "The NOBS AGENT team",
    ].join("\n"),
  };
}
