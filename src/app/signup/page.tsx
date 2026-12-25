import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account-shell";
import { SignupForm } from "@/components/signup-form";
import { T } from "@/lib/i18n/language-context";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Create your account",
  robots: { index: false },
  alternates: { canonical: "/signup" },
};

async function isStopped(ref: string | undefined): Promise<boolean> {
  if (!ref) return false;
  try {
    const partner = await prisma.referralPartner.findUnique({
      where: { referralCode: ref },
      select: { suspended: true },
    });
    return partner?.suspended ?? false;
  } catch {
    return false;
  }
}

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const stopped = await isStopped(ref);

  return (
    <AccountShell
      title="Create your account"
      lead="It is free, and it is where your project lives once we start."
      points={[
        "See where your project stands",
        "Send files and messages in one place",
        "Pay in parts and keep every receipt",
      ]}
    >
      {stopped ? (
        <>
          <p className="text-xl font-bold">
            <T>This link is no longer active</T>
          </p>
          <p className="mt-2 text-muted">
            <T>You can still create your account without it.</T>
          </p>
          <a href="/signup" className="btn btn-action mt-5">
            <T>Create an account</T>
          </a>
        </>
      ) : (
        <SignupForm referralCode={ref} />
      )}
      <p className="mt-6 border-t border-line pt-5">
        <T>Already have an account?</T>{" "}
        <Link href="/login" className="link">
          <T>Sign in</T>
        </Link>
      </p>
    </AccountShell>
  );
}
