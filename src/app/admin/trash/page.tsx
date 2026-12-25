import type { Metadata } from "next";
import { restoreAccount } from "@/app/admin/accounts/actions";
import { SavedForm } from "@/components/saved-form";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { readablePhone } from "@/lib/whatsapp-link";

export const metadata: Metadata = { title: "Deleted" };

export default async function DeletedPage() {
  const users = await prisma.user.findMany({
    where: { deletedAt: { not: null } },
    include: { referralPartner: { select: { id: true } } },
    orderBy: { deletedAt: "desc" },
  });

  return (
    <div className="max-w-3xl">
      <h1 className="display-md">Deleted</h1>
      <p className="mt-2 max-w-[62ch] text-muted">
        Client and partner accounts you deleted. If you bring one back, the person has to choose a new password with
        “Forgot password”.
      </p>
      {users.length === 0 ? (
        <p className="mt-6 text-muted">Nothing here.</p>
      ) : (
        <ul className="glass mt-6 divide-y divide-line rounded-2xl">
          {users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="font-bold">{user.name}</p>
                <p className="break-words text-muted">
                  {[user.originalEmail, user.phone && readablePhone(user.phone)].filter(Boolean).join(", ")}
                </p>
                <p className="text-muted">
                  {user.referralPartner ? "Partner" : "Client"}
                  {user.deletedAt && `, deleted ${shortDate(user.deletedAt)}`}
                </p>
              </div>
              <SavedForm action={restoreAccount} button="Bring back" busy="Bringing back" done="It is back." look="btn-line">
                <input type="hidden" name="userId" value={user.id} />
              </SavedForm>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
