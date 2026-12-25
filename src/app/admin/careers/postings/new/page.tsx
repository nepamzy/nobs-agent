import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createJob } from "@/app/admin/careers/actions";
import { JobForm } from "@/components/admin/job-form";

export const metadata: Metadata = { title: "Add a job" };

export default function NewJobPage() {
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/careers" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All jobs
        </Link>
        <h1 className="display-md">Add a job</h1>
      </div>
      <JobForm action={createJob} />
    </div>
  );
}
