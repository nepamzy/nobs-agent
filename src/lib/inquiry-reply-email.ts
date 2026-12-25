import { CLEAR, button, emailShell, esc, paragraph, sectionLabel, siteBase, whatsappUrl } from "@/lib/email-layout";

/** Our answer to someone who wrote through the contact form. */
export function buildInquiryReplyEmail({
  name,
  reply,
  attachment,
  originalMessage,
}: {
  name: string;
  reply: string;
  attachment: { url: string; name: string } | null;
  originalMessage: string;
}) {
  const firstName = name.trim().split(/\s+/)[0] || name;
  const whatsapp = whatsappUrl();
  const html = (text: string) => esc(text).replace(/\n/g, "<br />");

  const body = `
        <tr><td style="padding: 30px 32px 6px;">
          ${paragraph(`Hello ${esc(firstName)},`)}
          ${paragraph(html(reply), 18)}
          ${attachment ? paragraph(`Attached: <a href="${esc(attachment.url)}" style="color: #12151d;">${esc(attachment.name)}</a>`, 18) : ""}
          ${paragraph("Reply to this email to continue the conversation. You don't need an account.", 18)}
          ${whatsapp ? button(whatsapp, "Continue on WhatsApp") : ""}${button(`${siteBase()}/booking`, "Book a call", !whatsapp)}${CLEAR}
        </td></tr>
        <tr><td style="padding: 18px 32px 28px;">
          ${sectionLabel("You wrote")}
          <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #5b6272; margin: 0;">${html(originalMessage)}</p>
        </td></tr>`;

  return {
    subject: "NOBS AGENT replied to your message",
    html: emailShell({
      preheader: reply.replace(/\s+/g, " ").slice(0, 120),
      title: "Our reply to you",
      body,
      footerNote: "You are getting this because you wrote to us through the contact form on our website.",
    }),
    text: `Hello ${firstName},\n\n${reply}\n${attachment ? `\nAttached: ${attachment.url}\n` : ""}\nReply to this email to continue the conversation.\n\nYou wrote:\n${originalMessage}\n\nNOBS AGENT`,
  };
}
