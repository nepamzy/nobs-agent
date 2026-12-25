"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { letter } from "@/lib/letter";
import { notifyStudio } from "@/lib/studio-email";
import { getSiteUrl } from "@/lib/env";
import { isCloudinaryUrl } from "@/lib/is-cloudinary-url";
import { rateLimit } from "@/lib/rate-limit";
import { notifyFlowmint } from "@/lib/flowmint";
import { WORKER_POOL_JOB_ID, workerPoolJob } from "@/lib/worker-pool-job";

const applySchema = z.object({
  jobId: z.string().min(1),
  name: z.string().trim().min(2, "Write your name.").max(150),
  email: z.string().trim().email("Write your full email, like name@example.com."),
  phone: z.string().trim().min(7, "Write your phone number.").max(20),
  location: z.string().trim().min(2, "Write the city and country you live in.").max(150),
  portfolioUrl: z.string().trim().url("Write the whole link, starting with https://.").max(300).optional().or(z.literal("")),
  experience: z.string().trim().max(2000).optional().or(z.literal("")),
  source: z.string().trim().min(1, "Tell us how you heard about us."),
  coverLetter: z.string().trim().min(20, "Write a sentence or two about yourself."),
  // Only a file uploaded through the form, never a link to somewhere else.
  resumeUrl: z.string().refine(isCloudinaryUrl, "Attach your CV first."),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot
});

export type ApplyResult = { ok: true; statusUrl: string } | { ok: false; error: string };

export async function submitJobApplication(formData: FormData): Promise<ApplyResult> {
  const parsed = applySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Something is missing. Check your answers." };
  }

  const { jobId, name, email, phone, location, portfolioUrl, experience, source, coverLetter, resumeUrl } =
    parsed.data;

  const { success: withinLimit } = rateLimit(`job-apply:${email}`, 3, 60 * 60_000);
  if (!withinLimit) {
    return { ok: false, error: "You have sent us a few already. Wait an hour, then try again." };
  }

  try {
    const anyRole = jobId === WORKER_POOL_JOB_ID;
    const job = anyRole ? await workerPoolJob() : await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || (!job.active && !anyRole)) {
      return { ok: false, error: "This role is closed. Send your details for the next one." };
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId,
        name,
        email,
        phone,
        location,
        portfolioUrl: portfolioUrl || null,
        experience: experience || null,
        source,
        coverLetter,
        resumeUrl: resumeUrl || null,
      },
    });

    // The cover letter becomes the first message in the thread, so the
    // chat reads as one continuous conversation from the start.
    await prisma.jobMessage.create({
      data: {
        applicationId: application.id,
        fromAdmin: false,
        body: coverLetter,
        readByApplicant: true,
      },
    });

    notifyFlowmint("job_application_submitted", {
      applicationId: application.id,
      job: job.title,
      name,
      email,
      phone,
      location,
      portfolioUrl: portfolioUrl || null,
      experience: experience || null,
      source,
      coverLetter,
      resumeUrl: resumeUrl || null,
    });

    const statusUrl = `${getSiteUrl()}/careers/status/${application.accessToken}`;

    if (process.env.BREVO_API_KEY) {
      await Promise.all([
        sendBrevoEmail({
          to: [{ email, name }],
          ...letter({
            subject: `We have your application: ${job.title}`,
            title: "We have your application",
            name,
            parts: [
              "Thank you for your application. We read every one ourselves.",
              "This page shows our answer, and you can write to us there:",
              { button: "Open your application", href: statusUrl },
            ],
            footerNote: "You are getting this because you sent an application on our website.",
          }),
          // It is saved, so a refused email must not make people send it twice.
        }).catch((error) => console.error("[job-application] email failed", error)),
        notifyStudio({
          subject: `New application: ${job.title}, from ${name}`,
          rows: [
            ["Name", name],
            ["Email", email],
            ["Phone", phone],
            ["Lives in", location],
            ["Heard about it from", source],
            ["Portfolio or LinkedIn", portfolioUrl],
            ["Experience", experience],
            ["Résumé", resumeUrl],
          ],
          message: coverLetter,
          link: { href: `${getSiteUrl()}/admin/careers/applications/${application.id}`, label: "Read and answer it" },
          replyTo: email,
        }),
      ]);
    }

    return { ok: true, statusUrl };
  } catch (err) {
    console.error("[job-application] failed", err);
    return { ok: false, error: "That did not go through. Try again, or message us on WhatsApp." };
  }
}
