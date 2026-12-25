import type { Metadata } from "next";
import { ClientFields } from "@/components/admin/client-fields";
import { ClientList } from "@/components/admin/client-list";
import { SavedForm } from "@/components/saved-form";
import { prisma } from "@/lib/prisma";
import { readablePhone } from "@/lib/whatsapp-link";
import { createClient } from "./actions";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    // Someone whose account was deleted is on the "Deleted" page instead.
    where: { OR: [{ userId: null }, { user: { deletedAt: null } }] },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true, phone: true } } },
  });

  return (
    <div>
      <h1 className="display-md">Clients</h1>
      <p className="mt-2 max-w-[62ch] text-muted">
        Everyone with an account, and those you added yourself. Open one for their bookings, projects and messages.
      </p>
      <ClientList
        clients={clients.map((c) => ({
          id: c.id,
          name: c.name,
          about: [c.organization, c.sector].filter(Boolean).join(", "),
          contact: c.user
            ? [c.user.email, c.user.phone && readablePhone(c.user.phone)].filter(Boolean).join(", ")
            : "No account",
        }))}
      />
      <details className="mt-6 max-w-2xl">
        <summary className="link w-fit cursor-pointer py-2">Add a client who has no account</summary>
        <div className="glass mt-3 rounded-2xl p-5 sm:p-6">
          <SavedForm action={createClient} button="Add the client" busy="Adding" done="Added." clear>
            <ClientFields />
          </SavedForm>
        </div>
      </details>
    </div>
  );
}
