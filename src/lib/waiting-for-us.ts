import "server-only";
import { prisma } from "@/lib/prisma";

/** What the team still has to answer, for the admin menu and its first page. */
export async function waitingForUs() {
  const [leads, clients, enquiries, applicants, bookings, testimonials] = await Promise.all([
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.message.count({ where: { recipientId: null, readAt: null, sender: { role: "CLIENT" } } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.jobMessage.count({ where: { fromAdmin: false, readByAdmin: false } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.testimonial.count({ where: { approved: false } }),
  ]);
  return { leads, messages: clients + enquiries + applicants, bookings, testimonials };
}
