"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { revealRevenueAction, setRevenuePinAction } from "@/app/admin/analytics/pin-actions";

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG")}`;

function PinField({ name, label, first = false }: { name: string; label: string; first?: boolean }) {
  return (
    <input
      name={name}
      autoFocus={first}
      required
      maxLength={4}
      autoComplete="off"
      autoCapitalize="characters"
      placeholder={label}
      aria-label={label}
      className="input w-36! uppercase placeholder:normal-case"
    />
  );
}

/**
 * The amount is never sent with the page. The server hands it over only after
 * the right PIN, so there is nothing to find by looking into the locked page.
 */
export function RevenuePinGate({ pinIsSet, canManagePin }: { pinIsSet: boolean; canManagePin: boolean }) {
  const [hasPin, setHasPin] = useState(pinIsSet);
  const [amount, setAmount] = useState<number | null>(null);
  const [mode, setMode] = useState<"closed" | "unlock" | "set-pin">("closed");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function show(next: typeof mode) {
    setAmount(null);
    setError(null);
    setMode(next);
  }

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await revealRevenueAction(new FormData(event.currentTarget));
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setAmount(result.amount);
    setMode("closed");
  }

  async function savePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await setRevenuePinAction(new FormData(event.currentTarget));
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setHasPin(true);
    show("unlock");
  }

  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Money received so far</h2>
        <button
          type="button"
          onClick={() => show(amount !== null ? "closed" : hasPin ? "unlock" : "set-pin")}
          className="btn btn-line btn-sm"
        >
          {amount !== null ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          {amount !== null ? "Hide" : "Show"}
        </button>
      </div>

      {amount !== null && (
        <>
          <p className="mt-2 text-3xl font-bold break-words tabular-nums">{naira(amount)}</p>
          {canManagePin && (
            <button type="button" onClick={() => show("set-pin")} className="link mt-2 min-h-11">
              Change the PIN
            </button>
          )}
        </>
      )}

      {mode === "unlock" && (
        <form key="unlock" onSubmit={unlock} className="mt-4 flex flex-wrap items-center gap-3">
          <PinField name="pin" label="Your PIN" first />
          <button type="submit" disabled={busy} className="btn btn-action btn-sm">
            {busy ? "Checking" : "Show the amount"}
          </button>
        </form>
      )}

      {mode === "set-pin" && canManagePin && (
        <form key="set-pin" onSubmit={savePin} className="mt-4">
          <p className="mb-3 max-w-[62ch] text-muted">
            {hasPin ? "Choose a new PIN" : "Choose a PIN first"}: 2 letters and 2 digits, in any order. The Payments
            page opens with the same one.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <PinField name="pin" label="New PIN" first />
            <PinField name="confirmPin" label="Again" />
            <button type="submit" disabled={busy} className="btn btn-action btn-sm">
              {busy ? "Saving" : "Save the PIN"}
            </button>
          </div>
        </form>
      )}

      {mode === "set-pin" && !canManagePin && (
        <p className="mt-3 text-muted">There is no PIN yet. An admin has to choose one first.</p>
      )}

      {error && (
        <p role="alert" className="mt-3 text-bad">
          {error}
        </p>
      )}
    </section>
  );
}
