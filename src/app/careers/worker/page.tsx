import { pageMeta } from "@/lib/page-meta";
import { WORKER_POOL_JOB_ID } from "@/lib/worker-pool-job";
import { ApplyForm } from "@/components/apply-form";
import { PageHeader } from "@/components/page-header";
import { T } from "@/lib/i18n/language-context";

export const metadata = pageMeta({
  title: "Leave your details",
  description: "Leave your CV with NOBS AGENT for the next open role.",
  path: "/careers/worker",
});

export default function WorkerApplicationPage() {
  return (
    <>
      <PageHeader
        title={<T>Leave your details</T>}
        lead={<T>When a role opens, we go through this list first.</T>}
        crumbs={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers" }, { label: "Leave your details" }]}
      />
      <div className="wrap section grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <p className="max-w-[44ch] text-lg text-muted">
          <T>
            Developers, designers, or anyone who builds real technical work: send your CV, a link to something you made,
            and a short note on what you do.
          </T>
        </p>
        <ApplyForm jobId={WORKER_POOL_JOB_ID} anyRole />
      </div>
    </>
  );
}
