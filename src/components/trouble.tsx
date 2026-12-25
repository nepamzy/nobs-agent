"use client";

import { useEffect, useTransition } from "react";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { useLanguage } from "@/lib/i18n/language-context";

/** Shown in place of a page that failed to load. Used by the error.tsx files. */
export function Trouble({
  error,
  retry,
  title = "This page didn’t load",
  text = "Something failed on our side. It is usually over in a moment, so try again.",
}: {
  error: Error & { digest?: string };
  /** Asks the server for the page again. */
  retry: () => void;
  title?: string;
  text?: string;
}) {
  const { tx } = useLanguage();
  const [busy, start] = useTransition();

  useEffect(() => {
    console.error("[page failed]", error);
  }, [error]);

  return (
    <section className="bg-tint">
      <div className="wrap flex min-h-[34rem] flex-col items-start justify-center py-16">
        <h1 className="display-lg max-w-[16ch]">{tx(title)}</h1>
        <p className="lead mt-5 max-w-[46ch]">{tx(text)}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" disabled={busy} onClick={() => start(() => retry())} className="btn btn-action">
            {busy ? tx("One moment") : tx("Try again")}
          </button>
          <WhatsAppLink
            className="btn btn-line"
            message={
              error.digest
                ? "Hello NOBS AGENT, a page on your website doesn’t load. Code: {code}"
                : "Hello NOBS AGENT, a page on your website doesn’t load."
            }
            values={{ code: error.digest ?? "" }}
          >
            {tx("Message us on WhatsApp")}
          </WhatsAppLink>
        </div>
      </div>
    </section>
  );
}
