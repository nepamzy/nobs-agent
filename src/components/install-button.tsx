"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

function isInstalled(): boolean {
  // Safari on an iPhone keeps its own flag for this.
  const onIphone = (navigator as unknown as { standalone?: boolean }).standalone;
  return window.matchMedia("(display-mode: standalone)").matches || onIphone === true;
}

/** Puts the site on the phone's home screen. Not shown where that can't be done. */
export function InstallButton() {
  const { tx } = useLanguage();
  const [way, setWay] = useState<"ask" | "iphone" | null>(null);
  const [showHow, setShowHow] = useState(false);
  const waiting = useRef<InstallEvent | null>(null);

  useEffect(() => {
    if (isInstalled()) return;
    const keep = (event: Event) => {
      event.preventDefault();
      waiting.current = event as InstallEvent;
      setWay("ask");
    };
    window.addEventListener("beforeinstallprompt", keep);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setWay("iphone");
    return () => window.removeEventListener("beforeinstallprompt", keep);
  }, []);

  async function install() {
    if (way === "iphone") return setShowHow(!showHow);
    const event = waiting.current;
    if (!event) return;
    waiting.current = null;
    await event.prompt();
    if ((await event.userChoice).outcome === "accepted") setWay(null);
  }

  if (!way) return null;

  return (
    <>
      <button type="button" onClick={install} aria-expanded={way === "iphone" ? showHow : undefined} className="tool">
        <Download size={18} aria-hidden="true" />
        {tx("Install app")}
      </button>
      {showHow && (
        <p className="px-4 pb-2 text-muted">{tx("Tap the Share icon in Safari, then “Add to Home Screen”.")}</p>
      )}
    </>
  );
}
