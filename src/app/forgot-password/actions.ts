"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { findAccountId } from "@/lib/find-account";
import { prisma } from "@/lib/prisma";
import { sendBrevoEmail } from "@/lib/brevo";
import { getSiteUrl } from "@/lib/env";
import { buildPasswordResetEmail } from "@/lib/password-reset-email";
import { rateLimit } from "@/lib/rate-limit";

const emailSchema = z.object({ email: z.string().trim().email() });

export type ResetRequestResult = { ok: true } | { ok: false; error: string };

export async function requestPasswordReset(formData: FormData): Promise<ResetRequestResult> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, error: "Write your full email, like name@example.com." };

  const { email } = parsed.data;

  // Same generic response whether the account exists or not, so this
  // can't be used to check which emails have accounts on the site.
  const genericSuccess: ResetRequestResult = { ok: true };

  const { success: withinLimit } = rateLimit(`password-reset:${email}`, 3, 15 * 60_000);
  if (!withinLimit) return genericSuccess;

  try {
    const id = await findAccountId(email);
    const user = id ? await prisma.user.findUnique({ where: { id } }) : null;
    if (!user) return genericSuccess;

    const resetToken = await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    const resetUrl = `${getSiteUrl()}/reset-password/${resetToken.token}`;

    if (process.env.BREVO_API_KEY) {
      const mail = buildPasswordResetEmail({ name: user.name, resetUrl });
      await sendBrevoEmail({
        to: [{ email: user.email, name: user.name }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text,
      });
    }

    return genericSuccess;
  } catch (err) {
    console.error("[forgot-password] failed", err);
    return genericSuccess;
  }
}

const resetSchema = z
  .object({
    token: z.string().min(1),
    newPassword: z.string().min(8, "Use at least 8 characters for the password."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "The two passwords are not the same.",
    path: ["confirmPassword"],
  });

export type ResetCompleteResult = { ok: true } | { ok: false; error: string; expired?: boolean };

export async function completePasswordReset(formData: FormData): Promise<ResetCompleteResult> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Something is missing. Check your answers." };
  }

  const { token, newPassword } = parsed.data;

  const resetToken = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    return { ok: false, expired: true, error: "This link has expired or was already used." };
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    // The link came by email, so this also shows that the email is theirs.
    prisma.user.update({ where: { id: resetToken.userId }, data: { passwordHash, emailConfirmedAt: new Date() } }),
    prisma.passwordResetToken.update({ where: { id: resetToken.id }, data: { usedAt: new Date() } }),
  ]);

  return { ok: true };
}
