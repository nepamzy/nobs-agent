import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = { title: "Add a project" };

export default function NewProjectPage() {
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/portfolio" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All projects
        </Link>
        <h1 className="display-md">Add a project</h1>
        <p className="text-muted">Only the name matters today. You can fill in the rest later.</p>
      </div>
      <ProjectForm />
    </div>
  );
}
