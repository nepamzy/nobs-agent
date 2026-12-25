"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { EyeOff, Lock } from "lucide-react";
import { lockPaymentsAction, unlockPaymentsAction } from "@/app/admin/payments/actions";

// The locked state of the Payments page: nothing but this card is sent to the
// browser until the PIN is right.
export function PaymentsLockedCard({ pinIsSet }: { pinIsSet: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setChecking(true);
    const result = await unlockPaymentsAction(new FormData(event.currentTarget));
    setChecking(false);
    if (!result.ok) return setError(result.error);
    router.refresh();
  }

  return (
    <div className="glass mt-6 max-w-xl rounded-2xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2.5 text-xl font-bold">
        <Lock size={19} aria-hidden="true" />
        Payments are hidden
      </h2>
      {pinIsSet ? (
        <>
          <p className="mt-1 text-muted">Enter your PIN, the same one as on the Visitors page.</p>
          <form onSubmit={unlock} className="mt-4 flex flex-wrap items-center gap-3">
            <input
              name="pin"
              required
              maxLength={4}
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="Your PIN"
              aria-label="Your PIN"
              className="input w-36! uppercase placeholder:normal-case"
            />
            <button type="submit" disabled={checking} className="btn btn-action btn-sm">
              {checking ? "Checking" : "Show payments"}
            </button>
          </form>
          {error && (
            <p role="alert" className="mt-3 text-bad">
              {error}
            </p>
          )}
        </>
      ) : (
        <p className="mt-1 text-muted">
          There is no PIN yet. An admin chooses one at the bottom of the{" "}
          <Link href="/admin/analytics" className="link">
            Visitors page
          </Link>
          .
        </p>
      )}
    </div>
  );
}

export function HidePaymentsButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await lockPaymentsAction();
        router.refresh();
      }}
      className="btn btn-line btn-sm"
    >
      <EyeOff size={18} aria-hidden="true" /> Hide
    </button>
  );
}
