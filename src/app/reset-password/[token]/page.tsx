import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
  // The link in the address is a key. It must not travel to other sites.
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AccountShell title="Choose a new password">
      <ResetPasswordForm token={token} />
    </AccountShell>
  );
}
