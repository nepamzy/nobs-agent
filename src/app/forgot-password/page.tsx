import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { T } from "@/lib/i18n/language-context";

export const metadata: Metadata = {
  title: "Forgot your password?",
  robots: { index: false },
  alternates: { canonical: "/forgot-password" },
};

export default function ForgotPasswordPage() {
  return (
    <AccountShell title="Forgot your password?" lead="Write the email on your account. We send you a link to choose a new one.">
      <ForgotPasswordForm />
      <p className="mt-6 border-t border-line pt-5">
        <Link href="/login" className="link">
          <T>Back to sign in</T>
        </Link>
      </p>
    </AccountShell>
  );
}
