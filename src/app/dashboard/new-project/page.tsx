import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReadyBookingForm } from "@/components/ready-booking-form";
import { T } from "@/lib/i18n/language-context";

export const metadata: Metadata = { title: "Start a new project" };

export default function NewProjectPage() {
  return (
    <div className="max-w-3xl">
      <Link href="/dashboard/projects" className="link inline-flex min-h-11 items-center gap-2">
        <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
        <T>All projects</T>
      </Link>
      <h1 className="display-md mt-1">
        <T>Start a new project</T>
      </h1>
      <p className="lead mt-3 mb-6 max-w-[56ch]">
        <T>Tell us what you need and when we can talk. After the call you get one fixed price and a timeline in writing.</T>
      </p>
      <ReadyBookingForm />
    </div>
  );
}
