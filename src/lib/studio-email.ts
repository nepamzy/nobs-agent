import { sendBrevoEmail } from "@/lib/brevo";
import { contactEmail, esc } from "@/lib/email-layout";

/** Where the site's own notifications go. */
export function studioEmail(): string {
  return process.env.STUDIO_NOTIFICATION_EMAIL?.trim() || contactEmail();
}

/**
 * A plain notification to ourselves. Everything typed by a visitor is escaped,
 * so a form can't put links or pictures into our inbox. Never throws: what the
 * visitor sent is already saved by the time this runs.
 */
export async function notifyStudio({
  subject,
  rows,
  message,
  link,
  replyTo,
}: {
  subject: string;
  rows: [label: string, value: string | null | undefined][];
  message?: string | null;
  link?: { href: string; label: string } | null;
  replyTo?: string;
}): Promise<void> {
  if (!process.env.BREVO_API_KEY) return;
  const table = rows
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(
      ([label, value]) =>
        `<tr><td style="padding: 4px 16px 4px 0; color: #5b6272; vertical-align: top;">${esc(label)}</td><td style="padding: 4px 0;">${esc(value)}</td></tr>`,
    )
    .join("");
  const body = message ? `<p style="white-space: pre-wrap;">${esc(message)}</p>` : "";
  const action = link ? `<p><a href="${esc(link.href)}">${esc(link.label)}</a></p>` : "";
  try {
    await sendBrevoEmail({
      to: [{ email: studioEmail() }],
      subject: subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      htmlContent: `<div style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #12151d;">${body}<table cellpadding="0" cellspacing="0" style="font-size: 14px;">${table}</table>${action}</div>`,
      replyTo,
    });
  } catch (err) {
    console.error("[studio-email] could not send", err);
  }
}
