"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { sendBrevoEmail } from "@/lib/brevo";
import { buildConfirmEmail } from "@/lib/confirm-email-email";
import { confirmEmailUrl } from "@/lib/email-confirm";
import { contactEmail } from "@/lib/email-layout";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

/** Marks one of your own notifications as read and gives back where it leads. */
async function read(formData: FormData): Promise<string | null> {
  const session = await auth();
  if (!session) throw new Error("Not signed in.");
  const id = String(formData.get("id") ?? "");
  const found = await prisma.notification.findFirst({ where: { id, userId: session.user.id } });
  if (!found) return null;
  await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  revalidatePath("/dashboard", "layout");
  return found.link;
}

export async function closeNotification(formData: FormData) {
  await read(formData);
}

export async function openNotification(formData: FormData) {
  redirect((await read(formData)) ?? "/dashboard");
}

/** Emails the link that shows the bookings we made under someone's address. */
export async function sendConfirmLink() {
  const session = await auth();
  if (!session) throw new Error("Not signed in.");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, emailConfirmedAt: true },
  });
  if (user.emailConfirmedAt) return revalidatePath("/dashboard");
  if (!rateLimit(`confirm-email:${user.id}`, 3, 15 * 60_000).success) throw new Error("Too many requests.");

  const mail = buildConfirmEmail({ name: user.name, confirmUrl: confirmEmailUrl(user) });
  await sendBrevoEmail({
    to: [{ email: user.email, name: user.name }],
    subject: mail.subject,
    htmlContent: mail.html,
    textContent: mail.text,
    replyTo: contactEmail(),
  });
}
