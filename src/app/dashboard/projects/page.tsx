import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { auth } from "@/auth";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AttachFile } from "@/components/attach-file";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { T } from "@/lib/i18n/language-context";
import { bookingsFor } from "@/lib/my-bookings";
import { PROJECT_STEPS, projectStep } from "@/lib/portal-words";
import { prisma } from "@/lib/prisma";
import { cancelBooking, uploadBookingFile } from "./booking-actions";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const session = await auth();
  const userId = session!.user.id;
  const { where: mine } = await bookingsFor(userId);

  const [projects, requests] = await Promise.all([
    prisma.project.findMany({
      where: { clientUserId: userId },
      select: { id: true, title: true, status: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.booking.findMany({
      where: { AND: [mine, { status: "PENDING" }] },
      orderBy: { createdAt: "desc" },
      include: { files: { orderBy: { createdAt: "desc" } } },
    }),
  ]);

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="display-md">
          <T>Projects</T>
        </h1>
        <Link href="/dashboard/new-project" className="btn btn-action btn-sm">
          <T>Start a new project</T>
        </Link>
      </header>

      {requests.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>Waiting for us</T>
          </h2>
          <ul className="grid gap-3">
            {requests.map((request) => (
              <li key={request.id} className="glass rounded-2xl p-5 sm:p-6">
                <p className="text-lg font-bold">
                  <T>{request.serviceInterest}</T>
                </p>
                <p className="text-muted">
                  <T values={{ date: request.createdAt }}>
                    {"Sent {date}. We confirm it within one business day."}
                  </T>
                </p>
                {request.files.length > 0 && (
                  <ul className="mt-3">
                    {request.files.map((file) => (
                      <li key={file.id}>
                        <a
                          href={toDownloadUrl(file.url, file.fileName)}
                          className="link inline-flex min-h-11 max-w-full items-center gap-2"
                        >
                          <FileText size={18} aria-hidden="true" className="shrink-0" />
                          <span className="truncate">{file.fileName}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <AttachFile action={uploadBookingFile} fields={{ bookingId: request.id }} />
                  <form action={cancelBooking}>
                    <input type="hidden" name="bookingId" value={request.id} />
                    <ConfirmSubmit message="Cancel this request? You can send a new one any time." className="link min-h-11">
                      <T>Cancel the request</T>
                    </ConfirmSubmit>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {projects.length > 0 ? (
        <section>
          <h2 className="mb-3 text-xl font-bold">
            <T>Your projects</T>
          </h2>
          <ul className="glass divide-y divide-line rounded-2xl">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/dashboard/projects/${project.id}`} className="flex items-center gap-4 p-5 hover:underline sm:px-6">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold">{project.title}</span>
                    <span className="text-muted">
                      <T>{PROJECT_STEPS[projectStep(project.status)].label}</T>
                    </span>
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="glass max-w-[60ch] rounded-2xl p-6 text-muted">
          <T>Your projects show here once we agree on the work: the steps, the files and the messages about each one.</T>
        </p>
      )}
    </div>
  );
}
