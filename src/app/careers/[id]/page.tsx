import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ApplyForm } from "@/components/apply-form";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { excerpt } from "@/lib/excerpt";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return {};
    return pageMeta({
      title: job.title,
      description: excerpt(job.description, 155),
      path: `/careers/${id}`,
      picture: null,
    });
  } catch {
    return {};
  }
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const job = await prisma.job.findUnique({ where: { id } });

  if (!job || !job.active) notFound();

  return (
    <>
      <PageHeader
        title={job.title}
        lead={[job.department, job.location, job.type].filter(Boolean).join(", ")}
        crumbs={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers" }, { label: job.title }]}
      />
      <div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="space-y-10">
          <RichText text={job.description} className="text-lg" />
          {job.requirements && (
            <section>
              <h2 className="text-2xl font-bold">
                <T>What we are looking for</T>
              </h2>
              <RichText text={job.requirements} className="mt-3 text-lg" />
            </section>
          )}
        </div>
        <section>
          <h2 className="mb-5 text-2xl font-bold">
            <T>Apply for this role</T>
          </h2>
          <ApplyForm jobId={job.id} />
        </section>
      </div>
    </>
  );
}
