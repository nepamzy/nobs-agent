"use server";

import { notifyFlowmint } from "@/lib/flowmint";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { buildBookingEmail } from "@/lib/booking-emails";
import { esc } from "@/lib/email-layout";
import { createBookingCalendarEvent, deleteBookingCalendarEvent } from "@/lib/google-calendar";
import { budgetOptionsForService, OTHER_SERVICE_OPTION } from "@/lib/booking-budget-options";

const briefSchema = z
  .object({
    serviceInterest: z.string().trim().min(1, "Select what you're looking to build."),
    budgetRange: z.string().trim().min(1, "Select a budget range."),
    meetingType: z.string().trim().min(1, "Select a meeting type."),
    scheduledFor: z.string().trim().min(1, "Pick a preferred date and time."),
    notes: z.string().trim().min(20, "A few sentences helps, at least 20 characters."),
    // Checkbox is `required` in the UI; re-checked here since a server action
    // can still be invoked directly with a hand-built FormData.
    termsAccepted: z.literal("on", "You must agree to the Terms and Conditions."),
  })
  // Re-checked server-side, same reasoning as /api/booking/route.ts — the
  // budget must actually belong to the chosen package's real /pricing tiers.
  .refine((data) => budgetOptionsForService(data.serviceInterest).includes(data.budgetRange), {
    message: "That budget doesn't match the selected package. Please pick again.",
    path: ["budgetRange"],
  });

export async function submitProjectBrief(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  // "Something else, I'll describe it": the project is what they wrote.
  let serviceField = formData.get("serviceInterest");
  if (serviceField === OTHER_SERVICE_OPTION) {
    const typed = String(formData.get("serviceOther") ?? "").trim();
    if (typed.length < 2) throw new Error("Tell us what you would like to build.");
    serviceField = typed.slice(0, 150);
  }

  const parsed = briefSchema.safeParse({
    serviceInterest: serviceField,
    budgetRange: formData.get("budgetRange"),
    meetingType: formData.get("meetingType"),
    scheduledFor: formData.get("scheduledFor"),
    notes: formData.get("notes"),
    termsAccepted: formData.get("termsAccepted"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { serviceInterest, budgetRange, meetingType, scheduledFor, notes } = parsed.data;

  const client = await prisma.client.findUnique({ where: { userId: session.user.id } });
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const fullName = session.user.name ?? "Client";
  const email = session.user.email ?? "";
  const scheduledDate = new Date(scheduledFor);

  // Submitted briefs go through the exact same review path as a public
  // booking, one place for the studio to see and confirm new work,
  // rather than a separate, parallel system with its own review UI.
  const booking = await prisma.booking.create({
    data: {
      userId: session.user.id,
      clientId: client?.id,
      fullName,
      email,
      serviceInterest,
      budgetRange,
      meetingType,
      scheduledFor: scheduledDate,
      notes,
      status: "PENDING",
      termsAcceptedAt: new Date(),
      termsAcceptedIp: ip,
    },
  });

  notifyFlowmint("project_brief_submitted", {
    bookingId: booking.id,
    name: fullName,
    email,
    service: serviceInterest,
    budget: budgetRange,
    meetingType,
    scheduledFor: scheduledDate.toISOString(),
    notes,
  });

  try {
    const eventId = await createBookingCalendarEvent({
      fullName,
      email,
      serviceInterest,
      meetingType,
      scheduledFor: scheduledDate,
      notes,
    });
    if (eventId) {
      await prisma.booking.update({ where: { id: booking.id }, data: { calendarEventId: eventId } });
    }
  } catch (err) {
    console.error("[submitProjectBrief] calendar event creation failed", err);
  }

  if (process.env.BREVO_API_KEY && process.env.STUDIO_NOTIFICATION_EMAIL) {
    await sendBrevoEmail({
      to: [{ email: process.env.STUDIO_NOTIFICATION_EMAIL }],
      subject: `New project brief from dashboard: ${serviceInterest.replace(/\s+/g, " ")}`,
      htmlContent: `<p>${esc(session.user.name ?? session.user.email ?? "A client")} submitted a new brief via the dashboard.</p><p><strong>${esc(serviceInterest)}</strong> · ${esc(budgetRange)} · ${esc(meetingType)}</p><p>Preferred time: ${esc(new Date(scheduledFor).toString())}</p><p>${esc(notes).replace(/\n/g, "<br>")}</p>`,
    });
  }

  // The client gets the details back too, in the NOBS AGENT booking email.
  if (process.env.BREVO_API_KEY && email) {
    const mail = buildBookingEmail({
      bookingId: booking.id,
      name: fullName,
      email,
      serviceInterest,
      budgetRange,
      meetingType,
      scheduledFor: scheduledDate,
      notes,
      bookedBy: "client",
      hasAccount: true,
    });
    after(() =>
      sendBrevoEmail({
        to: [{ email, name: fullName }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text,
        replyTo: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "nobsagent0@gmail.com",
      }).catch((err) => console.error("[submitProjectBrief] client email failed", err))
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin/bookings");
  redirect("/dashboard?submitted=1");
}

export async function cancelProjectBrief(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const bookingId = formData.get("bookingId");
  if (typeof bookingId !== "string") throw new Error("Missing booking id.");

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.userId !== session.user.id) {
    throw new Error("Not authorized.");
  }
  // Only withdrawable before the studio has acted on it, once it's
  // confirmed (or further along), cancelling needs a real conversation,
  // not a silent delete.
  if (booking.status !== "PENDING") {
    throw new Error("This can only be cancelled while still pending review.");
  }

  await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });

  if (booking.calendarEventId) {
    try {
      await deleteBookingCalendarEvent(booking.calendarEventId);
    } catch (err) {
      console.error("[cancelProjectBrief] calendar event deletion failed", err);
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin/bookings");
}

const bookingFileSchema = z.object({
  bookingId: z.string().min(1),
  url: z.string().trim().url(),
  fileName: z.string().trim().min(1).max(200),
});

export async function uploadBookingFile(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const parsed = bookingFileSchema.safeParse({
    bookingId: formData.get("bookingId"),
    url: formData.get("url"),
    fileName: formData.get("fileName"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { bookingId, url, fileName } = parsed.data;

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error("Booking not found.");

  const isOwner = booking.userId === session.user.id;
  const isStaff = session.user.role === "ADMIN" || session.user.role === "STAFF";
  if (!isOwner && !isStaff) throw new Error("Not authorized.");

  await prisma.bookingFile.create({
    data: { bookingId, url, fileName, uploadedByRole: session.user.role },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/admin/bookings/${bookingId}`);
}
