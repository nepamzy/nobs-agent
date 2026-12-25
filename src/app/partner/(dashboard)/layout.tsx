import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { FileText, House } from "lucide-react";
import { auth } from "@/auth";
import { PortalFrame } from "@/components/portal-frame";
import { prisma } from "@/lib/prisma";

export default async function PartnerLayout({ children }: { children: ReactNode }) {
  // src/proxy.ts already keeps others out. Checked again here, so the page
  // stays safe if its list of paths ever falls behind.
  const session = await auth();
  if (session?.user.role !== "REFERRER") redirect("/login?callbackUrl=/partner");

  // Nobody sees the partner page before they agreed to the seat rules,
  // whichever way they got here.
  const partner = await prisma.referralPartner.findUnique({
    where: { userId: session.user.id },
    select: { inactivityPolicyAckAt: true },
  });
  if (partner && !partner.inactivityPolicyAckAt) redirect("/partner/policy");

  return (
    <PortalFrame
      label="Partner"
      email={session.user.email ?? ""}
      groups={[
        {
          items: [
            { label: "Overview", href: "/partner", icon: <House size={20} /> },
            { label: "Agreement", href: "/partner/agreement", icon: <FileText size={20} /> },
          ],
        },
      ]}
    >
      {children}
    </PortalFrame>
  );
}
