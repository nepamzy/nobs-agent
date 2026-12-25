import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { WORKER_POOL_JOB_ID } from "@/lib/worker-pool-job";

export const metadata: Metadata = { title: "Careers" };

export default async function AdminCareersPage() {
  const jobs = await prisma.job.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "desc" }],
    include: {
      applications: { select: { _count: { select: { messages: { where: { fromAdmin: false, readByAdmin: false } } } } } },
    },
  });

  return (
    <div className="grid max-w-3xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-md">Careers</h1>
        <Link href="/admin/careers/postings/new" className="btn btn-action btn-sm">
          <Plus size={18} aria-hidden="true" />
          Add a job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <p className="glass rounded-2xl p-6 text-muted">
          No jobs yet. Add one, and people can apply for it on the careers page.
        </p>
      ) : (
        <ul className="glass divide-y divide-line rounded-2xl">
          {jobs.map((job) => {
            const people = job.applications.length;
            const unread = job.applications.filter((application) => application._count.messages > 0).length;
            return (
              <li key={job.id}>
                <Link
                  href={`/admin/careers/postings/${job.id}/applications`}
                  className="group flex items-center gap-4 px-5 py-4 sm:px-6"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold group-hover:underline">{job.title}</span>
                    <span className="block text-muted">
                      {job.id === WORKER_POOL_JOB_ID
                        ? "People who left their details for later"
                        : `${job.active ? "Open" : "Closed"}, ${[job.location, job.type].filter(Boolean).join(", ")}`}
                    </span>
                    <span className="block font-semibold">
                      {people === 0 ? "Nobody yet" : people === 1 ? "1 person" : `${people} people`}
                    </span>
                  </span>
                  {unread > 0 && (
                    <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-action px-2 text-sm font-bold text-on-action">
                      {unread}
                      <span className="sr-only"> not read yet</span>
                    </span>
                  )}
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
