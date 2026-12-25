"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/lib/i18n/language-context";

export function SignOutButton() {
  const { tx } = useLanguage();

  async function leave() {
    await signOut({ redirect: false });
    // A full page load, so no page of the account stays in the browser's memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <button type="button" onClick={leave} className="tool">
      <LogOut size={18} aria-hidden="true" />
      {tx("Sign out")}
    </button>
  );
}
