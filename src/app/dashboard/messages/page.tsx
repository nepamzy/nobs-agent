import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { MessageTicks } from "@/components/message-ticks";
import { T } from "@/lib/i18n/language-context";
import { markDeliveredForViewer, markThreadReadForClient } from "@/lib/messaging";
import { prisma } from "@/lib/prisma";
import { sendDirectMessage } from "./direct-actions";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const session = await auth();
  const { id: userId, role } = session!.user;

  await markDeliveredForViewer(userId);
  await markThreadReadForClient(userId);

  const [messages, projects] = await Promise.all([
    prisma.message.findMany({
      where: { projectId: null, OR: [{ senderId: userId, recipientId: null }, { recipientId: userId }] },
      orderBy: { createdAt: "asc" },
    }),
    prisma.project.findMany({
      where: { clientUserId: userId },
      select: { id: true, title: true, messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <div className="grid gap-8">
      <h1 className="display-md">
        <T>Messages</T>
      </h1>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <Conversation
          empty="Write to us here about anything. We answer within one business day."
          lines={messages.map((message) => {
            const mine = message.senderId === userId;
            return {
              ...message,
              mine,
              who: "NOBS AGENT",
              at: message.createdAt,
              ticks: mine && <MessageTicks deliveredAt={message.deliveredAt} readAt={message.readAt} />,
            };
          })}
        />
        {/* Staff looking at this page have the inbox in the admin for this. */}
        {role === "CLIENT" && <MessageForm action={sendDirectMessage} />}
      </section>

      {projects.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>Messages about a project</T>
          </h2>
          <ul className="glass divide-y divide-line rounded-2xl">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/dashboard/projects/${project.id}`} className="flex items-center gap-4 p-5 hover:underline sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{project.title}</span>
                    <span className="block truncate text-muted">
                      {project.messages[0]?.body ?? <T>Nothing written yet</T>}
                    </span>
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
