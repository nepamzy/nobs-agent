import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Phone } from "lucide-react";
import { ApplicationStatusSelect } from "@/components/admin/application-status-select";
import { Conversation } from "@/components/conversation";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { MessageForm } from "@/components/message-form";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { readablePhone, whatsappLinkTo } from "@/lib/whatsapp-link";
import { postAdminReply } from "./actions";

export const metadata: Metadata = { title: "Application" };

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const application = await prisma.jobApplication.findUnique({
    where: { id },
    include: { job: true, messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!application) notFound();

  if (application.messages.some((message) => !message.fromAdmin && !message.readByAdmin)) {
    await prisma.jobMessage.updateMany({
      where: { applicationId: id, fromAdmin: false, readByAdmin: false },
      data: { readByAdmin: true },
    });
  }

  const { name, email, phone, job } = application;
  const chat = phone && whatsappLinkTo(phone, `Hello ${name.trim().split(/\s+/)[0]}, this is NOBS AGENT about your application.`);
  const facts = [
    ["Lives in", application.location],
    ["Heard about it from", application.source],
    ["Experience", application.experience],
  ].filter(([, value]) => value);

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link
          href={`/admin/careers/postings/${application.jobId}/applications`}
          className="link inline-flex min-h-11 items-center gap-2"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          {job.title}
        </Link>
        <h1 className="display-md">{name}</h1>
        <p className="text-muted">
          <a href={`mailto:${email}`} className="link break-all">
            {email}
          </a>
          , applied on {shortDate(application.createdAt)}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {chat && (
            <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-brand btn-sm">
              <WhatsAppIcon size={18} />
              Message on WhatsApp
            </a>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="btn btn-line btn-sm">
              <Phone size={18} aria-hidden="true" />
              Call {readablePhone(phone)}
            </a>
          )}
          {application.resumeUrl && (
            <a href={toDownloadUrl(application.resumeUrl, "resume.pdf")} className="btn btn-line btn-sm">
              <FileText size={18} aria-hidden="true" />
              Open the CV
            </a>
          )}
        </div>
      </div>

      <section className="glass grid gap-4 rounded-2xl p-5 sm:p-6">
        <ApplicationStatusSelect applicationId={application.id} currentStatus={application.status} />
        <dl className="grid gap-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="whitespace-pre-line">{value}</dd>
            </div>
          ))}
          {application.portfolioUrl && (
            <div>
              <dt className="text-muted">Their work</dt>
              <dd>
                <a
                  href={application.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="link break-all"
                >
                  {application.portfolioUrl}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold">Messages</h2>
        <Conversation
          empty="Nothing written yet."
          lines={application.messages.map((message) => ({
            ...message,
            mine: message.fromAdmin,
            who: name,
            at: message.createdAt,
          }))}
        />
        <MessageForm action={postAdminReply} fields={{ applicationId: application.id }} label="Your answer" />
        <p className="mt-3 text-muted">They get it by email, with a link to answer you.</p>
      </section>
    </div>
  );
}
