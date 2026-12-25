import type { ApplicationStatus } from "@prisma/client";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Conversation } from "@/components/conversation";
import { MessageForm } from "@/components/message-form";
import { PageHeader } from "@/components/page-header";
import { Steps } from "@/components/steps";
import { applicationStatus } from "@/lib/application-status";
import { T } from "@/lib/i18n/language-context";
import { prisma } from "@/lib/prisma";
import { postApplicantMessage } from "./actions";

// The address is the key to the application, so it must not leak to other sites.
export const metadata: Metadata = {
  title: "Your application",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const steps: ApplicationStatus[] = ["RECEIVED", "IN_REVIEW", "INTERVIEWING", "HIRED"];

export default async function ApplicationStatusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const application = await prisma.jobApplication.findUnique({
    where: { accessToken: token },
    include: { job: true, messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!application) notFound();

  if (application.messages.some((message) => message.fromAdmin && !message.readByApplicant)) {
    await prisma.jobMessage.updateMany({
      where: { applicationId: application.id, fromAdmin: true, readByApplicant: false },
      data: { readByApplicant: true },
    });
  }

  return (
    <div className="bg-tint">
      <PageHeader
        title={application.job.title}
        lead={
          <T values={{ name: application.name }}>
            {"The application of {name}. Keep the link to this page: it brings you back here without a password."}
          </T>
        }
      />
      <div className="wrap grid gap-6 py-10 lg:max-w-4xl lg:py-14">
        <section className="glass rounded-2xl p-5 sm:p-7">
          <h2 className="mb-4 text-xl font-bold">
            <T>Where it stands</T>
          </h2>
          {application.status === "REJECTED" ? (
            <p className="max-w-[60ch]">
              <T>
                We chose someone else for this role. Thank you for the time you put into it. You are welcome to apply
                again when another role opens.
              </T>
            </p>
          ) : (
            <Steps
              steps={steps.map((status) => applicationStatus[status])}
              current={steps.indexOf(application.status)}
            />
          )}
        </section>

        <section className="glass rounded-2xl p-5 sm:p-7">
          <h2 className="mb-4 text-xl font-bold">
            <T>Messages</T>
          </h2>
          <Conversation
            empty="Nothing here yet. When we write to you, you get an email too."
            lines={application.messages.map((message) => ({
              ...message,
              mine: !message.fromAdmin,
              who: "NOBS AGENT",
              at: message.createdAt,
            }))}
          />
          <MessageForm
            action={postApplicantMessage}
            fields={{ token }}
            signEndpoint="/api/cloudinary/sign-applicant-attachment"
            placeholder="Ask something, or add what you forgot."
          />
        </section>
      </div>
    </div>
  );
}
