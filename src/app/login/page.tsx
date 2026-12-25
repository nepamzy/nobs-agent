import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";
import { LoginForm } from "@/components/login-form";
import { T } from "@/lib/i18n/language-context";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
  alternates: { canonical: "/login" },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <AccountShell
      title="Sign in"
      lead="Your project, files, messages and receipts are inside."
    >
      <LoginForm callbackUrl={callbackUrl} />
      <p className="mt-6 border-t border-line pt-5">
        <T>New here?</T>{" "}
        <Link href="/signup" className="link">
          <T>Create an account</T>
        </Link>
      </p>
    </AccountShell>
  );
}
