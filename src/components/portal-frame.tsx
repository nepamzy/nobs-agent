import type { ReactNode } from "react";
import { InstallButton } from "@/components/install-button";
import { PortalNav, type PortalGroup } from "@/components/portal-nav";
import { PushSubscribeButton } from "@/components/push-subscribe-button";
import { SignOutButton } from "@/components/sign-out-button";

/** Around every page of a signed-in area: clients, partners and the team. */
export function PortalFrame({
  label,
  groups,
  email,
  children,
}: {
  /** The name of the menu, for screen readers. */
  label: string;
  groups: PortalGroup[];
  email: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-tint">
      <div className="wrap grid min-h-[80vh] content-start gap-x-10 gap-y-6 pt-4 pb-16 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:pt-10 lg:pb-24">
        <PortalNav label={label} groups={groups} />
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">{children}</div>
        <div className="self-start border-t border-line pt-4">
          <InstallButton />
          <PushSubscribeButton />
          <SignOutButton />
          <p className="px-4 pt-1 text-sm break-all text-muted">{email}</p>
        </div>
      </div>
    </div>
  );
}
