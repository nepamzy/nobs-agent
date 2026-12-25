import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { T } from "@/lib/i18n/language-context";
import { markNotificationsRead } from "@/lib/messaging";
import { prisma } from "@/lib/prisma";
import { postClientInquiryReply } from "./actions";

export const metadata: Metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const session = await auth();
  const userId = session!.user.id;

  await markNotificationsRead(userId, "/dashboard/inquiries");
  const enquiries = await prisma.contactMessage.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { replies: { orderBy: { createdAt: "asc" } } },
  });

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="display-md">
          <T>Enquiries</T>
        </h1>
        <p className="mt-2 text-muted">
          <T>What you sent us from the contact page while signed in, and our answers.</T>
        </p>
      </header>

      {enquiries.length === 0 && (
        <p className="glass max-w-[60ch] rounded-2xl p-6 text-muted">
          <T>You have not sent one yet.</T>{" "}
          <Link href="/dashboard/messages" className="link">
            <T>Write to us in Messages</T>
          </Link>
        </p>
      )}

      {enquiries.map((enquiry) => (
        <section key={enquiry.id} className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-xl font-bold">
              <T values={{ date: enquiry.createdAt }}>{"Sent {date}"}</T>
            </span>
            <span className={enquiry.handled ? "font-semibold text-good" : "text-muted"}>
              {enquiry.handled ? <T>Answered</T> : <T>Waiting for our answer</T>}
            </span>
          </h2>
          <Conversation
            empty=""
            lines={[
              { id: enquiry.id, mine: true, who: "", body: enquiry.message, at: enquiry.createdAt },
              ...enquiry.replies.map((reply) => ({
                ...reply,
                mine: !reply.fromAdmin,
                who: "NOBS AGENT",
                at: reply.createdAt,
              })),
            ]}
          />
          <MessageForm action={postClientInquiryReply} fields={{ contactMessageId: enquiry.id }} label="Your answer" />
        </section>
      ))}
    </div>
  );
}
