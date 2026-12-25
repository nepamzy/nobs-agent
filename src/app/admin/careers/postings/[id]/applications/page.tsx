import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { deleteJob, toggleJobActive } from "@/app/admin/careers/actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { applicationStatus } from "@/lib/application-status";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { WORKER_POOL_JOB_ID } from "@/lib/worker-pool-job";

export const metadata: Metadata = { title: "Who applied" };

export default async function JobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      applications: {
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { messages: { where: { fromAdmin: false, readByAdmin: false } } } } },
      },
    },
  });
  if (!job) notFound();
  const anyRole = job.id === WORKER_POOL_JOB_ID;

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/careers" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All jobs
        </Link>
        <h1 className="display-md">{job.title}</h1>
        <p className="text-muted">
          {anyRole
            ? "People who left their details on the careers page, for when a role opens."
            : `${[job.department, job.location, job.type].filter(Boolean).join(", ")}. ${job.active ? "Open for applications." : "Closed."}`}
        </p>
        {!anyRole && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`/admin/careers/postings/${job.id}/edit`} className="btn btn-brand btn-sm">
              Edit the job
            </Link>
            <form action={toggleJobActive}>
              <input type="hidden" name="id" value={job.id} />
              <input type="hidden" name="active" value={String(job.active)} />
              <button type="submit" className="btn btn-line btn-sm">
                {job.active ? "Close it" : "Open it again"}
              </button>
            </form>
            {job.active && (
              <Link href={`/careers/${job.id}`} className="btn btn-line btn-sm">
                See it on the website
              </Link>
            )}
          </div>
        )}
      </div>

      {job.applications.length === 0 ? (
        <p className="glass rounded-2xl p-6 text-muted">Nobody yet. You get an email when somebody applies.</p>
      ) : (
        <ul className="glass divide-y divide-line rounded-2xl">
          {job.applications.map((application) => (
            <li key={application.id}>
              <Link
                href={`/admin/careers/applications/${application.id}`}
                className="group flex items-center gap-4 px-5 py-4 sm:px-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold group-hover:underline">{application.name}</span>
                  <span className="block text-muted">
                    {[shortDate(application.createdAt), application.source && `from ${application.source}`]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <span className="block font-semibold">{applicationStatus[application.status]}</span>
                </span>
                {application._count.messages > 0 && (
                  <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-action px-2 text-sm font-bold text-on-action">
                    {application._count.messages}
                    <span className="sr-only"> not read yet</span>
                  </span>
                )}
                <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!anyRole && (
        <details className="px-1">
          <summary className="link w-fit cursor-pointer py-2">Delete this job</summary>
          <form action={deleteJob} className="mt-3">
            <input type="hidden" name="id" value={job.id} />
            <p className="mb-3 max-w-[60ch] text-muted">
              Everyone who applied and what you wrote to each other goes with it. To only stop new applications, close it
              instead.
            </p>
            <ConfirmSubmit
              message={`Delete "${job.title}" and its ${job.applications.length} applications? This cannot be undone.`}
              className="btn btn-line btn-sm text-bad"
            >
              Delete the job
            </ConfirmSubmit>
          </form>
        </details>
      )}
    </div>
  );
}
