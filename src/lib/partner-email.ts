import { getReferralWhatsAppChannelUrl } from "@/lib/env";
import { contactEmail, siteBase } from "@/lib/email-layout";
import { letter } from "@/lib/letter";

// What we write to partners.

const footerNote = "You are getting this because you signed up as a partner of NOBS AGENT.";
const partnerPage = () => ({ button: "Open your partner page", href: `${siteBase()}/partner` });
const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;

const names = (list: string[]) =>
  list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;

/** Goes out with the agreement attached. */
export function partnerWelcome({
  partnerName,
  referralCode,
  referralLink,
  fromWaitlist = false,
}: {
  partnerName: string;
  referralCode: string;
  referralLink: string;
  /** A place opened up for someone who was waiting. */
  fromWaitlist?: boolean;
}) {
  return letter({
    subject: "Welcome to NOBS AGENT",
    title: "Your partner account is ready",
    name: partnerName,
    parts: [
      fromWaitlist
        ? "A place opened up and it is yours. Your partner account works from now on."
        : "Thank you for joining us. Your partner account works from now on.",
      "Send this link to people who need a website or a system. When someone signs up through it and pays, we record your commission by itself.",
      {
        facts: [
          ["Your link", referralLink],
          ["Your code", referralCode],
        ],
      },
      "Add your bank account on your partner page, so your commission can go straight to it.",
      partnerPage(),
    ],
    footerNote,
  });
}

/** Follows the welcome email. */
export function partnerChecklist({ partnerName }: { partnerName: string }) {
  return letter({
    subject: "Four things to do this week",
    title: "Four things to do this week",
    name: partnerName,
    parts: [
      `1. Sign your agreement. It is attached to the welcome email. Sign it and send it back to ${contactEmail()} within 8 days.`,
      "2. Remember when you earn. Your commission comes when the person you sent books and pays, not when they sign up. So write to them again after you introduce them.",
      "3. Join the partner channel on WhatsApp. We share what works there, and answer questions.",
      { button: "Join the channel", href: getReferralWhatsAppChannelUrl() },
      "4. Put NOBS AGENT on your phone. On your partner page, tap “Install app”, then turn on notifications to hear the moment you earn something.",
    ],
    footerNote,
  });
}

/** Every two weeks, when someone they sent has not booked yet. */
export function partnerBookingNudge({ partnerName, clientNames }: { partnerName: string; clientNames: string[] }) {
  const who = names(clientNames);
  return letter({
    subject: `${who} did not book yet`,
    title: "Someone you sent did not book yet",
    name: partnerName,
    parts: [
      `${who} signed up through your link, but did not book a call with us yet.`,
      "You earn when they book and pay. A short message from you often helps: ask if they have questions, and send them the booking page.",
      { button: "Open the booking page", href: `${siteBase()}/booking` },
    ],
    footerNote,
  });
}

/** After two months in a row without a paying client. */
export function partnerInactivityWarning({ partnerName }: { partnerName: string }) {
  return letter({
    subject: "One month left to keep your partner place",
    title: "One month left to keep your place",
    name: partnerName,
    parts: [
      "Nobody you sent has paid in the last two months.",
      "Places are limited. By your agreement, after three months in a row your place goes to the next person who is waiting. One paying client in the next month starts the count again.",
      partnerPage(),
    ],
    footerNote,
  });
}

/** After the third month. */
export function partnerPaused({ partnerName }: { partnerName: string }) {
  return letter({
    subject: "Your partner account is paused",
    title: "Your partner account is paused",
    name: partnerName,
    parts: [
      "Nobody you sent has paid for three months in a row, so by your agreement your place went to the next person who was waiting.",
      `What you already earned stays yours. If you want to come back when a place opens up, write to ${contactEmail()}.`,
    ],
    footerNote,
  });
}

export function waitlistJoined({ name, position, statusUrl }: { name: string; position: number; statusUrl: string }) {
  return letter({
    subject: "You are on the waiting list",
    title: `You are number ${position} on the list`,
    name,
    parts: [
      "All partner places are taken right now, so we put you on the waiting list.",
      "When a place opens up it goes to the person who has waited longest. We email you then, and your account is ready. You don’t have to sign up again.",
      { button: "See your place on the list", href: statusUrl },
    ],
    footerNote,
  });
}

export function commissionEarned({
  partnerName,
  clientName,
  amount,
  ratePercent,
  autoPaidOut,
}: {
  partnerName: string;
  clientName: string;
  amount: number;
  ratePercent: number;
  autoPaidOut: boolean;
}) {
  let when = "We send it to your bank account ourselves. Your partner page shows when it is paid.";
  if (autoPaidOut) {
    when =
      ratePercent >= 20
        ? "The first 10% is on its way to your bank account. We send the other 10% ourselves, and your partner page shows when it is paid."
        : "It is on its way to your bank account.";
  }
  return letter({
    subject: `You earned ${naira(amount)}`,
    title: `You earned ${naira(amount)}`,
    name: partnerName,
    parts: [
      `${clientName} came through your link and just paid. Well done.`,
      {
        facts: [
          ["Client", clientName],
          ["Your share", `${ratePercent}%`],
          ["You earned", naira(amount)],
        ],
      },
      when,
      partnerPage(),
    ],
    footerNote,
  });
}

/** Their part of what a partner they brought in earned. */
export function overrideEarned({
  partnerName,
  recruitName,
  clientName,
  amount,
}: {
  partnerName: string;
  recruitName: string;
  clientName: string;
  amount: number;
}) {
  return letter({
    subject: `You earned ${naira(amount)}`,
    title: `You earned ${naira(amount)}`,
    name: partnerName,
    parts: [
      `${recruitName}, the partner you brought in, sent us a client who just paid. A part of it is yours.`,
      {
        facts: [
          ["Partner", recruitName],
          ["Client", clientName],
          ["You earned", naira(amount)],
        ],
      },
      partnerPage(),
    ],
    footerNote,
  });
}

/** The agreement once more, with the PDF attached. */
export function partnerAgreement({ partnerName }: { partnerName: string }) {
  return letter({
    subject: "Your partner agreement",
    title: "Your partner agreement",
    name: partnerName,
    parts: [
      `Your agreement is attached, with your details filled in. Read it, sign it, and send a scan or a photo of it back to ${contactEmail()}.`,
    ],
    footerNote,
  });
}
