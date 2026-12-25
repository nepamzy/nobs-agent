import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, FileText } from "lucide-react";
import { auth } from "@/auth";
import { AttachFile } from "@/components/attach-file";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { Steps } from "@/components/steps";
import { TestimonialCard } from "@/components/testimonial-card";
import { TestimonialThanks } from "@/components/testimonial-thanks";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { T } from "@/lib/i18n/language-context";
import { markNotificationsRead } from "@/lib/messaging";
import { PROJECT_STEPS, projectStep } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { postProjectComment, uploadClientFile } from "./actions";

export const metadata: Metadata = { title: "Your project" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, session] = await Promise.all([params, auth()]);
  const { id: userId, role } = session!.user;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      progress: { orderBy: { createdAt: "desc" }, take: 1 },
      files: { orderBy: { createdAt: "desc" } },
      milestones: { orderBy: { order: "asc" } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true, role: true } } } },
      testimonial: { select: { quote: true, approved: true } },
    },
  });
  const isStaff = role === "ADMIN" || role === "STAFF";
  if (!project || (!isStaff && project.clientUserId !== userId)) notFound();
  await markNotificationsRead(userId, `/dashboard/projects/${id}`);

  const delivered = project.status === "DELIVERED";
  const percent = delivered ? 100 : (project.progress[0]?.percentage ?? 0);

  return (
    <div className="grid gap-6">
      <header>
        <Link href="/dashboard/projects" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
          <T>All projects</T>
        </Link>
        <h1 className="display-md mt-1">{project.title}</h1>
        {project.clientBrief && (
          <p className="mt-3 max-w-[70ch] whitespace-pre-line text-muted">{project.clientBrief}</p>
        )}
      </header>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold">
          <T>Where it stands</T>
        </h2>
        <Steps steps={PROJECT_STEPS.map((step) => step.label)} current={projectStep(project.status)} />
        {percent > 0 && !delivered && (
          <p className="mt-4 text-muted">
            <T values={{ percent }}>{"About {percent}% of the work is done."}</T>
          </p>
        )}
        {project.milestones.length > 0 && (
          <ul className="mt-5 grid gap-2 border-t border-line pt-5">
            {project.milestones.map((milestone) => (
              <li key={milestone.id} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md ${
                    milestone.completed ? "bg-good text-raised" : "border-2 border-edge"
                  }`}
                >
                  {milestone.completed && (
                    <>
                      <Check size={15} strokeWidth={3.5} aria-hidden="true" />
                      <span className="sr-only">
                        <T>Done</T>
                      </span>
                    </>
                  )}
                </span>
                {milestone.title}
              </li>
            ))}
          </ul>
        )}
      </section>

      {delivered && role === "CLIENT" && !project.testimonial && (
        <TestimonialCard projectId={project.id} projectTitle={project.title} />
      )}
      {project.testimonial && <TestimonialThanks {...project.testimonial} />}

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-1 text-xl font-bold">
          <T>Files</T>
        </h2>
        {project.files.length === 0 ? (
          <p className="text-muted">
            <T>Logos, photos, documents: anything we need goes here, and so does what we send you.</T>
          </p>
        ) : (
          <ul>
            {project.files.map((file) => (
              <li key={file.id} className="flex flex-wrap items-center justify-between gap-x-4">
                <a
                  href={toDownloadUrl(file.url, file.fileName)}
                  className="link inline-flex min-h-11 min-w-0 items-center gap-2"
                >
                  <FileText size={18} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{file.fileName}</span>
                </a>
                <span className="text-sm text-muted">
                  {file.uploadedByRole === "CLIENT" ? (
                    <T values={{ date: file.createdAt }}>{"From you, {date}"}</T>
                  ) : (
                    <T values={{ date: file.createdAt }}>{"From us, {date}"}</T>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <AttachFile action={uploadClientFile} fields={{ projectId: project.id }} />
        </div>
      </section>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold">
          <T>Messages about this project</T>
        </h2>
        <Conversation
          empty="Questions and changes go here, so they stay with the project."
          lines={project.messages.map((message) => ({
            id: message.id,
            mine: message.senderId === userId,
            who: message.sender.role === "CLIENT" ? message.sender.name : `${message.sender.name}, NOBS AGENT`,
            body: message.body,
            at: message.createdAt,
          }))}
        />
        <MessageForm
          action={postProjectComment}
          fields={{ projectId: project.id }}
          attach={false}
          placeholder="Ask something, or tell us what to change."
        />
      </section>
    </div>
  );
}
