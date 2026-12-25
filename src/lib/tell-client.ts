import { after } from "next/server";
import { sendBrevoEmail } from "@/lib/brevo";
import { siteBase } from "@/lib/email-layout";
import { letter } from "@/lib/letter";
import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

/** Several messages or files in a row are one piece of news, not five emails. */
export const quarterOfAnHourAgo = () => new Date(Date.now() - 15 * 60 * 1000);

/**
 * We wrote or sent something. It waits for the client under "New for you", and
 * reaches them by email unless they switched that off in their settings.
 */
export async function tellClient(
  userId: string,
  { title, subject, text, link, button }: { title: string; subject: string; text: string; link: string; button: string },
): Promise<void> {
  const body = text.length > 120 ? `${text.slice(0, 120)}…` : text;

  const unread = await prisma.notification.findFirst({
    where: { userId, title, link, readAt: null, createdAt: { gt: quarterOfAnHourAgo() } },
    select: { id: true },
  });
  if (unread) await prisma.notification.update({ where: { id: unread.id }, data: { body } });
  else await prisma.notification.create({ data: { userId, title, body, link } });

  after(async () => {
    await sendPushToUser(userId, { title, body, url: link });
    if (unread || !process.env.BREVO_API_KEY) return;
    try {
      const client = await prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: { name: true, email: true, emailNotifications: true },
      });
      if (!client.emailNotifications) return;
      await sendBrevoEmail({
        to: [{ email: client.email, name: client.name }],
        ...letter({
          subject,
          title,
          name: client.name,
          parts: [text, { button, href: `${siteBase()}${link}` }],
          footerNote: "You can turn these emails off in the settings of your account.",
        }),
      });
    } catch (err) {
      console.error("[tell-client] the email did not go out", err);
    }
  });
}
