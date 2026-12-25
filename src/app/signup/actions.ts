"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendToFlowmint } from "@/lib/flowmint";
import { findAccountId } from "@/lib/find-account";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { buildClientWelcomeEmail } from "@/lib/client-welcome-email";
import { confirmEmailUrl } from "@/lib/email-confirm";
import { anonymizeUserAccount } from "@/lib/delete-user-account";

const REFERRAL_COOKIE = "nobs_ref";

// Best-effort — a missing/invalid/self-referral code should never block
// account creation, it just means no Referral row gets created. `formCode`
// (read straight from the signup form's hidden field, populated from the
// URL) is the primary, reliable source — the nobs_ref cookie that
// src/proxy.ts sets is a fallback for someone who clicked the link, browsed around,
// and signed up later without the query param still in their URL.
async function linkReferralIfPresent(newUserId: string, newUserEmail: string, formCode: string | null) {
  try {
    const code = formCode || (await cookies()).get(REFERRAL_COOKIE)?.value;
    if (!code) return;

    const partner = await prisma.referralPartner.findUnique({
      where: { referralCode: code },
      include: { user: true },
    });
    if (!partner || partner.suspended) return;
    if (partner.user.email.toLowerCase() === newUserEmail.toLowerCase()) return; // no self-referral

    await prisma.referral.create({
      data: { partnerId: partner.id, referredUserId: newUserId },
    });
  } catch (err) {
    console.error("[signup] referral link failed (non-fatal)", err);
  }
}

const signupSchema = z.object({
  name: z.string().trim().min(2, "Write your name.").max(150),
  organization: z.string().trim().max(150).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email("Write your full email, like name@example.com."),
  phone: z.string().trim().min(7, "Write your phone number.").max(20),
  password: z.string().min(8, "Use at least 8 characters for the password."),
});

export type SignupResult = { ok: true } | { ok: false; error: string; exists?: boolean };

export async function createClientAccount(formData: FormData): Promise<SignupResult> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    organization: formData.get("organization") ?? "",
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Something is missing. Check your answers." };
  }

  const { name, organization, email, phone, password } = parsed.data;

  try {
    const existingId = await findAccountId(email);
    const existing = existingId
      ? await prisma.user.findUnique({ where: { id: existingId }, include: { client: { select: { id: true } } } })
      : null;
    if (existing) {
      // A client login with no client profile is what is left when a client
      // was deleted from the admin before deleting also freed the email. That
      // person is allowed back in: release the old account (its bookings and
      // payments stay on file) and carry on with the new signup.
      const leftBehindByDeletion = existing.role === "CLIENT" && !existing.client && !existing.deletedAt;
      if (!leftBehindByDeletion) {
        return { ok: false, exists: true, error: "This email already has an account. Sign in instead." };
      }
      await anonymizeUserAccount(existing.id);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "CLIENT",
      },
    });

    // Every client gets a linked Client record on signup, so admin work
    // (attaching projects, testimonials) has somewhere to point immediately.
    await prisma.client.create({
      data: {
        name,
        organization: organization || null,
        userId: user.id,
      },
    });
    revalidatePath("/");
    after(() => sendToFlowmint("client_signed_up", { name, email, organization: organization || null }));

    const rawRef = formData.get("ref");
    await linkReferralIfPresent(user.id, email, typeof rawRef === "string" && rawRef ? rawRef : null);

    // Welcome email, sent after the response so signup never waits on it.
    // A failure is logged and never blocks the new account. Replies go to the
    // studio inbox because the sender address is a no-reply one.
    if (process.env.BREVO_API_KEY) {
      const welcome = buildClientWelcomeEmail({ name, organization, pageUrl: confirmEmailUrl(user) });
      after(() =>
        sendBrevoEmail({
          to: [{ email, name }],
          subject: welcome.subject,
          htmlContent: welcome.html,
          textContent: welcome.text,
          replyTo: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "nobsagent0@gmail.com",
        }).catch((err) => console.error("[signup] welcome email failed", err))
      );
    }

    return { ok: true };
  } catch (err) {
    console.error("[signup] failed", err);
    return { ok: false, error: "We couldn’t create the account just now. Try again in a minute." };
  }
}
