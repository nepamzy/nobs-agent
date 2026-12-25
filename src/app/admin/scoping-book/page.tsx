import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StartNotes } from "@/components/admin/start-notes";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { answeredText, readAnswers } from "@/lib/scoping-notes";

export const metadata: Metadata = { title: "Scoping book" };

export default async function ScopingBookPage() {
  const [clients, notes] = await Promise.all([
    prisma.client.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, organization: true } }),
    prisma.clientBrief.findMany({ orderBy: { updatedAt: "desc" }, include: { client: { select: { name: true } } } }),
  ]);

  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <h1 className="display-md">Scoping book</h1>
        <p className="mt-1 max-w-[62ch] text-muted">
          The questions to ask a client before you name a price, a list for each package. Tick them off while you talk.
        </p>
      </div>

      <section className="glass rounded-2xl p-5 sm:p-6">
        {clients.length > 0 ? (
          <StartNotes
            clients={clients.map(({ id, name, organization }) => ({
              id,
              label: organization ? `${name}, ${organization}` : name,
            }))}
          />
        ) : (
          <p className="text-muted">
            The notes belong to a client.{" "}
            <Link href="/admin/clients" className="link">
              Add your first client
            </Link>
          </p>
        )}
      </section>

      {notes.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Notes so far</h2>
          <ul className="glass divide-y divide-line rounded-2xl">
            {notes.map((one) => (
              <li key={one.id}>
                <Link
                  href={`/admin/clients/${one.clientId}/briefs/${one.id}`}
                  className="group flex items-center gap-4 px-5 py-4 sm:px-6"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold group-hover:underline">{one.client.name}</span>
                    <span className="block text-muted">{one.packageName}</span>
                    <span className="block text-muted">
                      {answeredText(readAnswers(one.answers))}, last changed {shortDate(one.updatedAt)}
                    </span>
                  </span>
                  <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
