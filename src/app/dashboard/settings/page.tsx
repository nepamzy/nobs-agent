import type { Metadata } from "next";
import { auth } from "@/auth";
import { ChangePasswordForm } from "@/components/change-password-form";
import { SavedForm } from "@/components/saved-form";
import { T } from "@/lib/i18n/language-context";
import { prisma } from "@/lib/prisma";
import { updateNotificationPreference, updateProfile } from "./actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session!.user.id },
    select: { name: true, email: true, phone: true, emailNotifications: true, client: { select: { organization: true } } },
  });

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="display-md">
        <T>Settings</T>
      </h1>

      <section className="glass rounded-2xl p-5 sm:p-7">
        <h2 className="mb-5 text-xl font-bold">
          <T>About you</T>
        </h2>
        <SavedForm action={updateProfile} button="Save" busy="Saving" done="Saved.">
          <div>
            <label htmlFor="settings-name" className="field-label">
              <T>Your name</T>
            </label>
            <input
              id="settings-name"
              name="name"
              defaultValue={user.name}
              required
              minLength={2}
              maxLength={150}
              autoComplete="name"
              className="input"
            />
          </div>
          {user.client && (
            <div>
              <label htmlFor="settings-organization" className="field-label">
                <T>Your business (optional)</T>
              </label>
              <input
                id="settings-organization"
                name="organization"
                defaultValue={user.client.organization ?? ""}
                maxLength={150}
                autoComplete="organization"
                className="input"
              />
            </div>
          )}
          <div>
            <label htmlFor="settings-phone" className="field-label">
              <T>Your phone number</T>
            </label>
            <input
              id="settings-phone"
              name="phone"
              type="tel"
              defaultValue={user.phone ?? ""}
              maxLength={20}
              autoComplete="tel"
              className="input"
            />
          </div>
          <div>
            <p className="field-label">
              <T>Your email</T>
            </p>
            <p className="[overflow-wrap:anywhere]">{user.email}</p>
            <p className="mt-1 text-muted">
              <T>Write to us if it has to change.</T>
            </p>
          </div>
        </SavedForm>
      </section>

      <section className="glass rounded-2xl p-5 sm:p-7">
        <h2 className="mb-5 text-xl font-bold">
          <T>Password</T>
        </h2>
        <ChangePasswordForm />
      </section>

      <section className="glass rounded-2xl p-5 sm:p-7">
        <h2 className="mb-5 text-xl font-bold">
          <T>Emails</T>
        </h2>
        <SavedForm action={updateNotificationPreference} button="Save" busy="Saving" done="Saved." look="btn-line">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              name="emailNotifications"
              defaultChecked={user.emailNotifications}
              className="mt-0.5 h-6 w-6 shrink-0 accent-accent"
            />
            <span>
              <T>Email me when there is a new message here. Receipts always come by email.</T>
            </span>
          </label>
        </SavedForm>
      </section>
    </div>
  );
}
