"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { siteBase } from "@/lib/email-layout";
import { deleteBookingCalendarEvent } from "@/lib/google-calendar";
import { mayOpenBooking } from "@/lib/my-bookings";
import { callTime } from "@/lib/nigeria-time";
import { prisma } from "@/lib/prisma";
import { notifyStudio } from "@/lib/studio-email";
import { quarterOfAnHourAgo } from "@/lib/tell-client";

/** Takes back a request we have not confirmed yet. */
export async function cancelBooking(formData: FormData) {
  const session = await auth();
  const id = String(formData.get("bookingId") ?? "");
  if (!session || !(await mayOpenBooking(session.user.id, id))) throw new Error("Not authorized.");

  const booking = await prisma.booking.findUniqueOrThrow({ where: { id } });
  // Once it is confirmed, stopping it is a conversation, not a button.
  if (booking.status !== "PENDING") throw new Error("This booking is already confirmed.");
  await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });

  if (booking.calendarEventId) {
    await deleteBookingCalendarEvent(booking.calendarEventId).catch((err) =>
      console.error("[cancelBooking] the calendar entry is still there", err),
    );
  }

  after(() =>
    notifyStudio({
      subject: `${booking.fullName} cancelled their booking request`,
      rows: [
        ["Wanted", booking.serviceInterest],
        ["The call was for", callTime(booking.scheduledFor)],
      ],
      link: { href: `${siteBase()}/admin/bookings/${id}`, label: "Open the booking" },
      replyTo: booking.email,
    }),
  );

  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin/bookings");
}

const fileSchema = z.object({
  bookingId: z.string().min(1),
  url: z.string().trim().url(),
  fileName: z.string().trim().min(1).max(200),
});

export async function uploadBookingFile(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Not authorized.");

  const { bookingId, url, fileName } = fileSchema.parse(Object.fromEntries(formData));
  const isStaff = session.user.role === "ADMIN" || session.user.role === "STAFF";
  if (!isStaff && !(await mayOpenBooking(session.user.id, bookingId))) throw new Error("Not authorized.");

  const alreadyTold = await prisma.bookingFile.count({
    where: { bookingId, uploadedByRole: session.user.role, createdAt: { gt: quarterOfAnHourAgo() } },
  });
  const { booking } = await prisma.bookingFile.create({
    data: { bookingId, url, fileName, uploadedByRole: session.user.role },
    select: { booking: { select: { fullName: true, email: true, serviceInterest: true } } },
  });
  if (!isStaff && alreadyTold === 0) {
    after(() =>
      notifyStudio({
        subject: `${booking.fullName} added a file to their booking`,
        rows: [
          ["Booking", booking.serviceInterest],
          ["File", fileName],
        ],
        link: { href: `${siteBase()}/admin/bookings/${bookingId}`, label: "Open the booking" },
        replyTo: booking.email,
      }),
    );
  }

  revalidatePath("/dashboard/projects");
  revalidatePath(`/admin/bookings/${bookingId}`);
}
