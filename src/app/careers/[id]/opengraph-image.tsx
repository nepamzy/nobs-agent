import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sharePicture, shareSize } from "@/lib/share-picture";

export const alt = "The name of this open role at NOBS AGENT";
export const size = shareSize;
export const contentType = "image/png";

export default async function JobPicture({ params }: { params: Promise<{ id: string }> }) {
  const job = await prisma.job.findUnique({ where: { id: (await params).id } });
  if (!job?.active) notFound();
  return sharePicture(job.title, ["Open role", job.location].filter(Boolean).join(", "));
}
