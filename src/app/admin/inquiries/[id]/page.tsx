import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { prisma } from "@/lib/prisma";
import { markInquiryHandled, postAdminInquiryReply } from "../actions";

export const metadata: Metadata = { title: "Enquiry" };

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const enquiry = await prisma.contactMessage.findUnique({
    where: { id },
    include: { replies: { orderBy: { createdAt: "asc" } } },
  });
  if (!enquiry) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/inbox" className="link inline-flex min-h-11 items-center gap-2">
        <ArrowLeft size={18} aria-hidden="true" />
        Inbox
      </Link>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="display-md">{enquiry.name}</h1>
          <p className="text-muted">
            {enquiry.company && `${enquiry.company}, `}
            <a href={`mailto:${enquiry.email}`} className="link break-all">
              {enquiry.email}
            </a>
          </p>
        </div>
        {enquiry.handled ? (
          <p className="font-semibold text-good">Answered</p>
        ) : (
          <form action={markInquiryHandled}>
            <input type="hidden" name="id" value={enquiry.id} />
            <button type="submit" className="btn btn-line btn-sm">
              No answer needed
            </button>
          </form>
        )}
      </div>

      <div className="glass rounded-2xl p-5 sm:p-6">
        <Conversation
          empty=""
          lines={[
            { id: enquiry.id, mine: false, who: enquiry.name, body: enquiry.message, at: enquiry.createdAt },
            ...enquiry.replies.map((reply) => ({
              ...reply,
              mine: reply.fromAdmin,
              who: enquiry.name,
              at: reply.createdAt,
            })),
          ]}
        />
        <MessageForm action={postAdminInquiryReply} fields={{ contactMessageId: enquiry.id }} label="Your answer" />
        <p className="mt-3 text-muted">
          {enquiry.userId
            ? "They get it by email, and see it in their account."
            : "They get it by email. They wrote without an account, so that is the only place they see it."}
        </p>
      </div>
    </div>
  );
}
