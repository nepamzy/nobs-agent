import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { buildBookingEmail } from "@/lib/booking-emails";
import { contactEmail, siteBase } from "@/lib/email-layout";
import { auth } from "@/auth";
import { checkBookingAvailability, takenTimes } from "@/lib/booking-availability";
import { notifyAdminsPush } from "@/lib/push";
import { sendToFlowmint } from "@/lib/flowmint";
import { createBookingCalendarEvent } from "@/lib/google-calendar";
import {
  budgetOptionsForService,
  isFixedRecurringRate,
  isAiAutomationService,
  AI_BUDGET_OPTION,
} from "@/lib/booking-budget-options";
import { BOOKING_CURRENCY_CODES } from "@/lib/booking-currencies";
import { callTime } from "@/lib/nigeria-time";
import { meetingName } from "@/lib/portal-words";
import { notifyStudio } from "@/lib/studio-email";
import type { Booking } from "@prisma/client";

const bookingSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    serviceInterest: z.string().trim().min(2).max(150),
    budgetRange: z.string().trim().min(1).max(50),
    currency: z.enum(BOOKING_CURRENCY_CODES).default("NGN"),
    meetingType: z.enum(["video", "phone", "in-person"]),
    scheduledFor: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "Choose a day.",
    }),
    notes: z.string().trim().max(3000).optional().or(z.literal("")),
    website: z.string().max(0).optional().or(z.literal("")), // honeypot
    // Checkbox is `required` in the UI, but that only stops the browser form
    // — enforced again here so hitting this API directly can't skip it, same
    // reasoning as the auth check below.
    termsAccepted: z.literal("on", "Tick this to agree to the terms."),
  })
  // AI Automation is never priced on the form, in any currency — the only
  // accepted budget is the "find out during your scoping call" option.
  .refine(
    (data) => !isAiAutomationService(data.serviceInterest) || data.budgetRange === AI_BUDGET_OPTION,
    {
      message: "Choose a budget. “Other” lets you write your own.",
      path: ["budgetRange"],
    }
  )
  // A recurring NGN rate (Website Maintenance, SEO) is a real fixed price,
  // not a range, and the booking form never offers a "write your own"
  // escape hatch for it — so it's the one case still checked against the
  // known value, closing off posting directly to this endpoint with a
  // number that isn't the actual rate. Every other NGN service's
  // budgetRange is either one of its real tiered ranges, or
  // free text from the form's "Other — I'll describe it" option, and a
  // non-NGN booking's budgetRange is the package's real international
  // price computed client-side from a live exchange rate (or likewise
  // free text) — none of those have a fixed list to check against, and
  // it's informational only (never the actual charge; the admin sets the
  // real price at confirm time, see admin/bookings/actions.ts), so any
  // non-empty value (already enforced by budgetRange's own min/max above)
  // is accepted. isFixedRecurringRate is checked directly rather than
  // inferred from budgetOptionsForService's result length, since the AI
  // "scoping call" option is also a single string but isn't a real
  // commitment the way a recurring rate is.
  .refine(
    (data) => {
      if (data.currency !== "NGN") return true;
      if (!isFixedRecurringRate(data.serviceInterest)) return true;
      return budgetOptionsForService(data.serviceInterest).includes(data.budgetRange);
    },
    {
      message: "Choose a budget. “Other” lets you write your own.",
      path: ["budgetRange"],
    }
  );

/** Which times on a day are gone, so the form can show it before anyone fills it in. */
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`booking-times:${ip}`, 40, 60_000).success) {
    return NextResponse.json({ full: false, taken: [] }, { status: 429 });
  }
  const day = req.nextUrl.searchParams.get("day") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) {
    return NextResponse.json({ full: false, taken: [] }, { status: 400 });
  }
  try {
    return NextResponse.json(await takenTimes(day));
  } catch (err) {
    console.error("[booking] could not read the taken times", err);
    return NextResponse.json({ full: false, taken: [] }, { status: 500 });
  }
}

/**
 * The calendar, FLOWMINT, our phones and the emails. The booking is saved and
 * the visitor has their answer by the time this runs, so each part may fail on
 * its own without anyone being told that the booking did.
 */
async function tellEveryone(booking: Booking) {
  const { fullName, email, serviceInterest, budgetRange, meetingType, scheduledFor, notes } = booking;
  const adminPage = `/admin/bookings/${booking.id}`;

  const calendar = async () => {
    const calendarEventId = await createBookingCalendarEvent({
      fullName,
      email,
      serviceInterest,
      meetingType,
      scheduledFor,
      notes: notes ?? undefined,
    });
    if (calendarEventId) await prisma.booking.update({ where: { id: booking.id }, data: { calendarEventId } });
  };

  const confirmation = async () => {
    if (!process.env.BREVO_API_KEY) return;
    const mail = buildBookingEmail({
      bookingId: booking.id,
      name: fullName,
      email,
      serviceInterest,
      budgetRange,
      meetingType,
      scheduledFor,
      notes,
      bookedBy: "client",
      pageUrl: `${siteBase()}/dashboard`,
    });
    await sendBrevoEmail({
      to: [{ email, name: fullName }],
      subject: mail.subject,
      htmlContent: mail.html,
      textContent: mail.text,
      replyTo: contactEmail(),
    });
  };

  const jobs = await Promise.allSettled([
    calendar(),
    confirmation(),
    sendToFlowmint("form_submitted", {
      form: "booking",
      bookingId: booking.id,
      name: fullName,
      email,
      service: serviceInterest,
      budget: budgetRange,
      meetingType,
      scheduledFor: scheduledFor.toISOString(),
      notes,
    }),
    notifyAdminsPush({
      title: "New booking",
      body: `${fullName} wants ${serviceInterest}, ${callTime(scheduledFor, "short")}`,
      url: adminPage,
    }),
    notifyStudio({
      subject: `New booking: ${fullName}`,
      message: notes,
      rows: [
        ["Name", fullName],
        ["Email", email],
        ["Service", serviceInterest],
        ["Budget", budgetRange],
        ["Meeting", meetingName[meetingType] ?? meetingType],
        ["Time", `${callTime(scheduledFor)}, Nigerian time`],
      ],
      link: { href: `${siteBase()}${adminPage}`, label: "Open the booking" },
      replyTo: email,
    }),
  ]);
  for (const job of jobs) if (job.status === "rejected") console.error(`[booking] ${booking.id}`, job.reason);
}

export async function POST(req: NextRequest) {
  // Booking requires an account, this is enforced here (not just in the
  // UI) so the API can't be hit directly to skip signup.
  const session = await auth();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in again, then send it once more." },
      { status: 401 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = rateLimit(`booking:${ip}`, 5, 60_000);
  if (!success) {
    return NextResponse.json(
      { error: "Too many tries. Wait a minute, then try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Something is missing. Check your answers." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Something is missing. Check your answers." },
      { status: 400 }
    );
  }

  const { fullName, email, serviceInterest, budgetRange, currency, meetingType, scheduledFor, notes } =
    parsed.data;

  const scheduledDate = new Date(scheduledFor);

  const availability = await checkBookingAvailability(scheduledDate);
  if (!availability.ok) {
    return NextResponse.json({ error: availability.error, field: availability.field }, { status: 409 });
  }

  try {
    // Persist to `Booking` so it shows up in /admin → Bookings. Tied to
    // the signed-in account so it appears in their dashboard too.
    const booking = await prisma.booking.create({
      data: {
        userId: session.user.id,
        clientId: (await prisma.client.findUnique({ where: { userId: session.user.id } }))?.id,
        fullName,
        email,
        serviceInterest,
        budgetRange,
        currency,
        meetingType,
        scheduledFor: scheduledDate,
        notes: notes || null,
        status: "PENDING",
        // Set server-side, never from the client — this is what the
        // eventual Client Service Agreement cites as proof of acceptance.
        termsAcceptedAt: new Date(),
        termsAcceptedIp: ip,
      },
    });

    after(() => tellEveryone(booking));

    return NextResponse.json({ ok: true, bookingId: booking.id }, { status: 200 });
  } catch (err) {
    console.error("[booking] failed to process submission", err);
    return NextResponse.json(
      { error: "That did not go through. Try again, or message us on WhatsApp." },
      { status: 500 }
    );
  }
}
