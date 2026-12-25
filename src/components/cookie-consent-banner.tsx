"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readConsent, writeConsent } from "@/lib/consent";
import { useLanguage } from "@/lib/i18n/language-context";

export function CookieConsentBanner() {
  const { tx } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (readConsent() !== null) return;
    // Held back a beat so it doesn't compete with the hero's first paint —
    // a first-time visitor sees the actual page before any notice banner.
    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  // No longer a real accept/decline choice — analytics isn't conditional
  // on it (confirmed with the user). This is just a one-time notice; a
  // single dismissal still marks it seen and fires the same event the
  // install-prompt modal waits on before showing itself.
  function handleDismiss() {
    writeConsent("granted");
    setVisible(false);
    window.dispatchEvent(new Event("nobs-consent-changed"));
  }

  if (!visible) return null;

  return (
    <div className="notice">
      <p className="flex-1 text-sm">
        {tx("We use cookies to keep the site working and to see which pages help.")}{" "}
        <Link href="/privacy" className="link">
          {tx("Privacy")}
        </Link>
      </p>
      <button type="button" onClick={handleDismiss} className="btn btn-sm btn-brand">
        {tx("Got it")}
      </button>
    </div>
  );
}
