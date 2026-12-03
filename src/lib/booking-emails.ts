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

// The email a client gets when a booking is made for them (by the NOBS AGENT
// team, from the admin side) or by them (the public form or their dashboard).
// It repeats every detail of the booking so they can check it, says what
// happens next, and never states a price: the price is only agreed later, and
// the payment link comes in its own email at that point.

const MEETING_LABELS: Record<string, string> = {
  video: "Video call",
  phone: "Phone call",
  "in-person": "In person (Kaduna)",
};

export type BookingEmailInput = {
  bookingId: string;
  name: string;
  email: string;
  serviceInterest: string;
  budgetRange: string;
  meetingType: string;
  scheduledFor: Date;
  notes?: string | null;
  // "team": booked on the client's behalf by NOBS AGENT. "client": they
  // booked it themselves, this is the confirmation.
  bookedBy: "team" | "client";
  // True when the booking is attached to an account, so the dashboard link
  // will show it. Otherwise the email points to creating an account instead.
  hasAccount: boolean;
};

// Short reference the client can quote, e.g. BK-AB12CD34.
export function bookingReference(bookingId: string) {
  return `BK-${bookingId.slice(-8).toUpperCase()}`;
}

// The form stores the wall-clock time exactly as it was typed (it is parsed as
// UTC on the server), so it is shown back the same way: no timezone shifting.
function formatWhen(d: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(d);
}

function detailRow(label: string, valueHtml: string, last = false) {
  const border = last ? "" : `border-bottom: 1px solid ${GOLD}33;`;
  return `
    <tr>
      <td valign="top" width="34%" style="padding: 12px 16px; ${border} font-family: Arial, sans-serif; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: ${SLATE};">${label}</td>
      <td valign="top" style="padding: 12px 16px; ${border} font-family: Arial, sans-serif; font-size: 14px; line-height: 1.55; color: ${INK};">${valueHtml}</td>
    </tr>`;
}

export function buildBookingEmail(input: BookingEmailInput): { subject: string; html: string; text: string } {
  const site = siteBase();
  const wa = whatsappUrl();
  const reply = contactEmail();
  const first = input.name.trim().split(/\s+/)[0] || "there";
  const ref = bookingReference(input.bookingId);
  const meeting = MEETING_LABELS[input.meetingType] ?? input.meetingType;
  const when = formatWhen(input.scheduledFor);
  const notes = input.notes?.trim() || "";
  // Single line, so a pasted newline can never end up in the subject header.
  const projectLine = input.serviceInterest.replace(/\s+/g, " ").trim();
  const team = input.bookedBy === "team";

  const dashboardUrl = `${site}/dashboard`;
  const signupUrl = `${site}/signup`;

  const lead = team
    ? `We have booked your project with NOBS AGENT on your behalf. Here are the details, so you can check everything is right.`
    : `We have received your booking request. Here are the details you sent us.`;

  const rows = [
    detailRow("Reference", `<strong>${ref}</strong>`),
    detailRow("Project", `<strong>${esc(input.serviceInterest)}</strong>`),
    detailRow("Budget", esc(input.budgetRange)),
    detailRow("Meeting", esc(meeting)),
    detailRow("Date and time", esc(when)),
    ...(notes ? [detailRow("Notes", esc(notes).replace(/\n/g, "<br />"))] : []),
    detailRow("Booked for", `${esc(input.name)}<br /><span style="color: ${SLATE};">${esc(input.email)}</span>`, true),
  ].join("");

  const next = [
    ["We review your booking", "The team looks at what you want built and prepares for the conversation."],
    ["We confirm the details with you", "We confirm the exact time, talk through the scope and agree the price together."],
    ["You pay securely, online", "Once the price is agreed we email you a payment link. Every payment comes with a numbered receipt."],
  ]
    .map(
      ([t, b], i) => `
    <tr>
      <td width="40" valign="top" style="padding: 0 14px 16px 0;">
        <div style="width: 28px; height: 28px; line-height: 28px; border-radius: 14px; background: ${GOLD}; color: ${INK}; font-weight: bold; font-size: 13px; text-align: center; font-family: Arial, sans-serif;">${i + 1}</div>
      </td>
      <td valign="top" style="padding: 0 0 16px 0; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: ${INK};">
        <strong>${t}</strong><br /><span style="color: ${SLATE};">${b}</span>
      </td>
    </tr>`
    )
    .join("");

  const account = input.hasAccount
    ? `You can follow this booking, your payments and your messages to us from your dashboard.`
    : `Create a free account with this email address to follow this booking, your payments and your messages to us.`;

  const body = `
        <tr>
          <td style="padding: 30px 32px 6px;">
            ${paragraph(`${team ? "Your project is on our books." : `Thank you, ${esc(first)}.`} ${lead}`, 20)}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #f7f2e7; border: 1px solid ${GOLD}55; border-radius: 8px; border-collapse: separate;">
              ${rows}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding: 26px 32px 6px;">
            ${sectionLabel("What happens next")}
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">${next}</table>
            ${paragraph(account, 16)}
            <div style="padding: 0 0 8px;">
              ${input.hasAccount ? button(dashboardUrl, "Open my dashboard") : button(signupUrl, "Create my account")}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding: 8px 32px 30px;">
            ${paragraph(
              `Something not right, or want to change the time? Just reply to this email${wa ? ` or message us on <a href="${wa}" style="color: ${GOLD_DARK};">WhatsApp</a>` : ""} and quote <strong>${ref}</strong>.`,
              6
            )}
            <p style="font-family: Georgia, serif; font-size: 15px; color: ${INK}; margin: 16px 0 0;">The NOBS AGENT team</p>
          </td>
        </tr>`;

  const html = emailShell({
    preheader: `${input.serviceInterest} is booked. Reference ${ref}.`,
    title: team ? `Congratulations, ${esc(first)}!` : `Booking received, ${esc(first)}.`,
    body,
    footerNote: `This email is about booking ${ref}, made with this email address.`,
  });

  const text = [
    team ? `Congratulations, ${first}!` : `Booking received, ${first}.`,
    "",
    `${team ? "Your project is on our books." : `Thank you, ${first}.`} ${lead}`,
    "",
    `Reference: ${ref}`,
    `Project: ${input.serviceInterest}`,
    `Budget: ${input.budgetRange}`,
    `Meeting: ${meeting}`,
    `Date and time: ${when}`,
    ...(notes ? [`Notes: ${notes}`] : []),
    `Booked for: ${input.name} (${input.email})`,
    "",
    "What happens next",
    "1. We review your booking.",
    "2. We confirm the details with you: the exact time, the scope and the price.",
    "3. Once the price is agreed we email you a secure payment link. Every payment comes with a numbered receipt.",
    "",
    account,
    input.hasAccount ? dashboardUrl : signupUrl,
    "",
    `Something not right, or want to change the time? Reply to this email and quote ${ref}.`,
    ...(wa ? [`WhatsApp: ${wa}`] : []),
    "",
    "The NOBS AGENT team",
    `NOBS AGENT, Kaduna, Nigeria. ${reply}`,
  ].join("\n");

  return {
    subject: team
      ? projectLine.length <= 40
        ? `Congratulations ${first}, your ${projectLine} project is booked`
        : `Congratulations ${first}, your project is booked`
      : `We have your booking request, ${first} (${ref})`,
    html,
    text,
  };
}
