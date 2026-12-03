// Brevo (formerly Sendinblue) transactional email, a direct REST call,
// same lightweight pattern the Resend integration used, no extra SDK
// dependency needed. Docs: https://developers.brevo.com/reference/sendtransacemail

type SendEmailArgs = {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
  textContent?: string;
  replyTo?: string;
  attachment?: { name: string; content: string }[]; // content is base64
};

export async function sendBrevoEmail({ to, subject, htmlContent, textContent, replyTo, attachment }: SendEmailArgs) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[brevo] BREVO_API_KEY not set, skipping email send.");
    return { skipped: true };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || "no-reply@nobsagent.com";

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: "NOBS AGENT", email: senderEmail },
      to,
      subject,
      htmlContent,
      ...(textContent ? { textContent } : {}),
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      ...(attachment ? { attachment } : {}),
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Brevo send failed (${res.status}): ${errText}`);
  }

  return res.json();
}
