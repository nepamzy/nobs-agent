import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { updateJob } from "@/app/admin/careers/actions";
import { JobForm } from "@/components/admin/job-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Edit the job" };

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) notFound();

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link
          href={`/admin/careers/postings/${job.id}/applications`}
          className="link inline-flex min-h-11 items-center gap-2"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          {job.title}
        </Link>
        <h1 className="display-md">Edit the job</h1>
      </div>
      <JobForm action={updateJob} defaultValues={job} />
    </div>
  );
}
