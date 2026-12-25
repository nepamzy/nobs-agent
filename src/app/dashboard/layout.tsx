import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { CreditCard, FolderKanban, House, Mail, MessageSquare, Settings } from "lucide-react";
import { auth } from "@/auth";
import { PortalFrame } from "@/components/portal-frame";
import { prisma } from "@/lib/prisma";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login?callbackUrl=/dashboard");
  const userId = session.user.id;

  const [updates, messages, enquiries] = await Promise.all([
    prisma.notification.count({ where: { userId, readAt: null } }),
    prisma.message.count({ where: { recipientId: userId, readAt: null } }),
    prisma.contactMessage.count({ where: { userId } }),
  ]);

  const size = 20;
  return (
    <PortalFrame
      label="Your account"
      email={session.user.email ?? ""}
      groups={[
        {
          items: [
            { label: "Overview", href: "/dashboard", icon: <House size={size} />, badge: updates },
            {
              label: "Projects",
              href: "/dashboard/projects",
              icon: <FolderKanban size={size} />,
              also: ["/dashboard/new-project"],
            },
            { label: "Messages", href: "/dashboard/messages", icon: <MessageSquare size={size} />, badge: messages },
            { label: "Payments", href: "/dashboard/payments", icon: <CreditCard size={size} /> },
            // Only for people who once wrote to us on the contact page.
            ...(enquiries > 0
              ? [{ label: "Enquiries", href: "/dashboard/inquiries", icon: <Mail size={size} /> }]
              : []),
            { label: "Settings", href: "/dashboard/settings", icon: <Settings size={size} /> },
          ],
        },
      ]}
    >
      {children}
    </PortalFrame>
  );
}
