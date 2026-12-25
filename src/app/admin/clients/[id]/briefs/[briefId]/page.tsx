import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { ScopingNotes } from "@/components/admin/scoping-notes";
import { getScopingPackage } from "@/lib/data/scoping-book";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { readAnswers } from "@/lib/scoping-notes";
import { deleteNotes } from "../actions";

export const metadata: Metadata = { title: "Scoping notes" };

export default async function ScopingNotesPage({ params }: { params: Promise<{ id: string; briefId: string }> }) {
  const { id, briefId } = await params;
  const notes = await prisma.clientBrief.findUnique({
    where: { id: briefId },
    include: { client: { select: { name: true } } },
  });
  if (!notes || notes.clientId !== id) notFound();
  const included = getScopingPackage(notes.packageKey)?.recap;

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href={`/admin/clients/${id}`} className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          {notes.client.name}
        </Link>
        <h1 className="display-md">{notes.packageName}</h1>
        <p className="text-muted">Questions to ask before you name a price. Started {shortDate(notes.createdAt)}.</p>
        {included && (
          <p className="mt-3 max-w-[70ch]">
            <span className="font-semibold">In this package:</span> {included}
          </p>
        )}
      </div>

      <ScopingNotes id={notes.id} title={`${notes.packageName} for ${notes.client.name}`} start={readAnswers(notes.answers)} />

      <details className="px-1">
        <summary className="link w-fit cursor-pointer py-2">Delete these notes</summary>
        <form action={deleteNotes} className="mt-3">
          <input type="hidden" name="id" value={notes.id} />
          <ConfirmSubmit message="Delete these notes? This cannot be undone." className="btn btn-line btn-sm text-bad">
            Delete the notes
          </ConfirmSubmit>
        </form>
      </details>
    </div>
  );
}
