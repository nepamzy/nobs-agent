import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sendAdminDirectReply } from "@/app/dashboard/messages/direct-actions";
import { markThreadReadForAdmin } from "@/lib/messaging";
import { MessageTicks } from "@/components/message-ticks";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { ArrowLeft } from "lucide-react";

async function getThread(clientUserId: string) {
  const client = await prisma.user.findUnique({ where: { id: clientUserId } });
  if (!client) return null;

  const messages = await prisma.message.findMany({
    where: {
      projectId: null,
      OR: [{ senderId: clientUserId, recipientId: null }, { recipientId: clientUserId }],
    },
    orderBy: { createdAt: "asc" },
  });

  return { client, messages };
}

export default async function AdminClientThreadPage({
  params,
}: {
  params: Promise<{ clientUserId: string }>;
}) {
  const { clientUserId } = await params;

  const data = await getThread(clientUserId);

  if (!data) notFound();
  const { client, messages } = data;

  await markThreadReadForAdmin(clientUserId);

  return (
    <div>
      <Link
        href="/admin/inbox"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent"
      >
        <ArrowLeft size={15} /> Back to the inbox
      </Link>

      <h1 className="mt-4 mb-6 display-md">
        {client.name}
      </h1>

      <div className="glass rounded-2xl p-6">
        <Conversation
          empty="Nothing written yet."
          lines={messages.map((message) => {
            const mine = message.recipientId !== null;
            return {
              ...message,
              mine,
              who: client.name,
              at: message.createdAt,
              ticks: mine && <MessageTicks deliveredAt={message.deliveredAt} readAt={message.readAt} />,
            };
          })}
        />
        <MessageForm action={sendAdminDirectReply} fields={{ clientUserId }} label="Your answer" />
      </div>
    </div>
  );
}
