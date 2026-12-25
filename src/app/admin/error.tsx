"use client";

import { useEffect, useTransition } from "react";

/** Anything an admin page or action throws lands here, inside the admin menu. */
export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [busy, start] = useTransition();

  useEffect(() => {
    console.error("[admin] page failed", error);
  }, [error]);

  return (
    <div className="glass mt-8 max-w-lg rounded-2xl p-6 sm:p-8">
      <h1 className="text-xl font-bold">This page didn’t load</h1>
      <p className="mt-2 text-muted">
        The database did not answer, or something in this page failed. Nothing you saved before is lost.
      </p>
      {error.digest && <p className="mt-2 text-sm text-muted">Code for the server log: {error.digest}</p>}
      <button type="button" disabled={busy} onClick={() => start(() => retry())} className="btn btn-action btn-sm mt-5">
        {busy ? "One moment" : "Try again"}
      </button>
    </div>
  );
}
