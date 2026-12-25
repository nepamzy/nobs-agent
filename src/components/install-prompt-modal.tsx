"use client";

import { useEffect, useState, useRef } from "react";
import { Download, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

const SEEN_KEY = "nobs_install_prompt_seen";

// Chrome/Edge/Android fire a real `beforeinstallprompt` event when the
// site qualifies as installable, that event has to be captured and
// held onto, the browser only offers it once and expects a listener
// already in place, not requested after the fact. Safari/iOS never
// fires this at all, "Add to Home Screen" there is a manual Share-menu
// action with no programmatic trigger, so this prompt only ever
// appears where the browser genuinely supports it.
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallPromptModal() {
  const { tx } = useLanguage();
  const [visible, setVisible] = useState(false);
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    function handlePrompt(e: Event) {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
    }
    window.addEventListener("beforeinstallprompt", handlePrompt);
    return () => window.removeEventListener("beforeinstallprompt", handlePrompt);
  }, []);

  useEffect(() => {
    function handleConsentChanged() {
      const alreadySeen = localStorage.getItem(SEEN_KEY) === "true";
      const alreadyInstalled = window.matchMedia("(display-mode: standalone)").matches;
      if (alreadySeen || alreadyInstalled) return;

      // Give the browser a moment to actually deliver the event before
      // deciding there's nothing to offer, it can arrive slightly after
      // page load. Also spaced out from the cookie banner's own dismissal
      // so it doesn't feel like one overlay was instantly swapped for
      // another right after the visitor just closed something.
      setTimeout(() => {
        if (deferredPrompt.current) {
          setVisible(true);
        }
      }, 1800);
    }
    window.addEventListener("nobs-consent-changed", handleConsentChanged);
    return () => window.removeEventListener("nobs-consent-changed", handleConsentChanged);
  }, []);

  async function handleInstall() {
    localStorage.setItem(SEEN_KEY, "true");
    setVisible(false);
    if (!deferredPrompt.current) return;
    await deferredPrompt.current.prompt();
    deferredPrompt.current = null;
  }

  function handleDismiss() {
    localStorage.setItem(SEEN_KEY, "true");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="notice">
      <p className="flex-1 text-sm">{tx("Keep NOBS AGENT on your home screen. It opens like an app.")}</p>
      <button type="button" onClick={handleInstall} className="btn btn-sm btn-brand">
        <Download size={17} />
        {tx("Install")}
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={tx("Not now")}
        className="-me-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-field-strong"
      >
        <X size={18} />
      </button>
    </div>
  );
}
