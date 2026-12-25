import type { Metadata } from "next";
import { auth } from "@/auth";
import { InboxTabs, type InboxRow } from "@/components/admin/inbox-tabs";
import { dayAndTime } from "@/lib/dates";
import { markDeliveredForViewer } from "@/lib/messaging";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Inbox" };

export default async function InboxPage() {
  const session = await auth();
  if (session) await markDeliveredForViewer(session.user.id, true);

  const [messages, enquiries, applications] = await Promise.all([
    // Written by clients, on their Messages page or about one project.
    prisma.message.findMany({
      where: { recipientId: null, sender: { role: "CLIENT" } },
      orderBy: { createdAt: "desc" },
      include: { sender: { select: { name: true } }, project: { select: { title: true } } },
    }),
    prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 100 }),
    prisma.jobApplication.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        job: { select: { title: true } },
        messages: { where: { fromAdmin: false, readByAdmin: false }, select: { id: true } },
      },
    }),
  ]);

  // One row per conversation, with its newest message.
  const clients = new Map<string, InboxRow>();
  for (const { project, sender, ...message } of messages) {
    const id = message.projectId ?? message.senderId;
    const row = clients.get(id);
    const isNew = message.readAt ? 0 : 1;
    if (row) row.unread += isNew;
    else {
      clients.set(id, {
        id,
        href: project ? `/admin/portfolio/${id}/edit#messages` : `/admin/messages/${id}`,
        title: project ? `${sender.name}, about ${project.title}` : sender.name,
        text: message.body,
        when: dayAndTime(message.createdAt),
        unread: isNew,
      });
    }
  }

  return (
    <>
      <h1 className="display-md mb-5">Inbox</h1>
      <InboxTabs
        tabs={[
          { label: "Clients", empty: "No client has written yet.", rows: [...clients.values()] },
          {
            label: "Enquiries",
            empty: "Nobody has used the contact form yet.",
            rows: enquiries.map((enquiry) => ({
              id: enquiry.id,
              href: `/admin/inquiries/${enquiry.id}`,
              title: enquiry.company ? `${enquiry.name}, ${enquiry.company}` : enquiry.name,
              text: enquiry.message,
              when: enquiry.handled ? "Answered" : dayAndTime(enquiry.createdAt),
              unread: enquiry.handled ? 0 : 1,
            })),
          },
          {
            label: "Job applications",
            empty: "Nobody has applied yet.",
            rows: applications.map((application) => ({
              id: application.id,
              href: `/admin/careers/applications/${application.id}`,
              title: application.name,
              text: application.job.title,
              when: dayAndTime(application.createdAt),
              unread: application.messages.length,
            })),
          },
        ]}
      />
    </>
  );
}
