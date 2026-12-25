import { prisma } from "@/lib/prisma";

// Called when either side's inbox loads, marks anything addressed to
// them as delivered, this is the "delivered" tick's actual trigger since
// there's no real-time push to hang it on. Plain function, not a server
// action, deliberately, revalidatePath isn't needed here since the page
// is already rendering with fresh data on this exact request.
export async function markDeliveredForViewer(viewerId: string, isStaff = false) {
  try {
    await prisma.message.updateMany({
      where: {
        deliveredAt: null,
        OR: [
          { recipientId: viewerId },
          // Messages to us have no recipient. Only our own team receives them.
          ...(isStaff ? [{ recipientId: null, senderId: { not: viewerId } }] : []),
        ],
      },
      data: { deliveredAt: new Date() },
    });
  } catch {
    // non-critical
  }
}

export async function markThreadReadForClient(userId: string) {
  try {
    await prisma.message.updateMany({
      where: { recipientId: userId, readAt: null },
      data: { readAt: new Date() },
    });
    await markNotificationsRead(userId, "/dashboard/messages");
  } catch {
    // non-critical
  }
}

/** "New message" notifications are done with once the page they lead to is open. */
export async function markNotificationsRead(userId: string, link: string) {
  await prisma.notification.updateMany({ where: { userId, link, readAt: null }, data: { readAt: new Date() } });
}

/** What clients wrote about one project, read once we open the project. */
export async function markProjectReadForAdmin(projectId: string) {
  await prisma.message.updateMany({
    where: { projectId, sender: { role: "CLIENT" }, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function markThreadReadForAdmin(clientUserId: string) {
  try {
    await prisma.message.updateMany({
      where: { senderId: clientUserId, recipientId: null, readAt: null },
      data: { readAt: new Date() },
    });
  } catch {
    // non-critical
  }
}
