import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Handshake,
  House,
  Mail,
  Megaphone,
  MessageSquareText,
  Newspaper,
  Quote,
  Share2,
  Trash2,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import { PortalFrame } from "@/components/portal-frame";
import { waitingForUs } from "@/lib/waiting-for-us";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };

const size = 20;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // src/proxy.ts already keeps others out. Checked again here, so the pages
  // stay safe if its list of paths ever falls behind.
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/login?callbackUrl=/admin");
  }
  const waiting = await waitingForUs();

  return (
    <PortalFrame
      label="Admin"
      email={session.user.email ?? ""}
      groups={[
        { items: [{ label: "Overview", href: "/admin", icon: <House size={size} /> }] },
        {
          title: "Customers",
          items: [
            { label: "Leads", href: "/admin/leads", icon: <UserPlus size={size} />, badge: waiting.leads },
            {
              label: "Inbox",
              href: "/admin/inbox",
              icon: <Mail size={size} />,
              badge: waiting.messages,
              also: ["/admin/messages", "/admin/inquiries"],
            },
            { label: "Bookings", href: "/admin/bookings", icon: <CalendarClock size={size} />, badge: waiting.bookings },
            { label: "Payments", href: "/admin/payments", icon: <CreditCard size={size} /> },
            { label: "Clients", href: "/admin/clients", icon: <Users size={size} />, also: ["/admin/accounts"] },
            { label: "Scoping book", href: "/admin/scoping-book", icon: <ClipboardList size={size} /> },
          ],
        },
        {
          title: "Website",
          items: [
            { label: "Posts to share", href: "/admin/share", icon: <Share2 size={size} /> },
            { label: "Portfolio", href: "/admin/portfolio", icon: <FolderKanban size={size} /> },
            { label: "Blog", href: "/admin/blog", icon: <Newspaper size={size} /> },
            {
              label: "Testimonials",
              href: "/admin/testimonials",
              icon: <Quote size={size} />,
              badge: waiting.testimonials,
            },
            { label: "Notice on top", href: "/admin/content", icon: <Megaphone size={size} /> },
            { label: "Founder", href: "/admin/founder", icon: <UserRound size={size} /> },
            { label: "Visitors", href: "/admin/analytics", icon: <BarChart3 size={size} /> },
            { label: "Asked the assistant", href: "/admin/assistant", icon: <MessageSquareText size={size} /> },
          ],
        },
        {
          title: "Team",
          items: [
            { label: "Careers", href: "/admin/careers", icon: <Briefcase size={size} /> },
            { label: "Partners", href: "/admin/partners", icon: <Handshake size={size} /> },
            { label: "Deleted", href: "/admin/trash", icon: <Trash2 size={size} /> },
          ],
        },
      ]}
    >
      {children}
    </PortalFrame>
  );
}
