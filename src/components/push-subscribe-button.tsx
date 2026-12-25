"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function keyBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

function save(method: "POST" | "DELETE", body: object) {
  return fetch("/api/push/subscribe", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/** Messages on the phone even when the site is closed. Not shown where that can't work. */
export function PushSubscribeButton() {
  const { tx } = useLanguage();
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    void navigator.serviceWorker.ready
      .then((worker) => worker.pushManager.getSubscription())
      .then((subscription) => setOn(Boolean(subscription)));
  }, []);

  async function change() {
    setBusy(true);
    try {
      const { pushManager } = await navigator.serviceWorker.ready;
      if (on) {
        const subscription = await pushManager.getSubscription();
        if (subscription) {
          await save("DELETE", { endpoint: subscription.endpoint });
          await subscription.unsubscribe();
        }
        setOn(false);
      } else if ((await Notification.requestPermission()) === "granted") {
        const subscription = await pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(KEY!),
        });
        const { endpoint, keys } = subscription.toJSON();
        await save("POST", { endpoint, keys });
        setOn(true);
      } else {
        setBlocked(true);
      }
    } catch (error) {
      console.error("[push] could not change", error);
    }
    setBusy(false);
  }

  if (on === null) return null;

  return (
    <>
      <button type="button" onClick={change} disabled={busy} className="tool">
        {on ? <BellOff size={18} aria-hidden="true" /> : <Bell size={18} aria-hidden="true" />}
        {on ? tx("Turn off notifications") : tx("Turn on notifications")}
      </button>
      {blocked && (
        <p className="px-4 pb-2 text-muted">
          {tx("This browser blocks notifications from us. You can allow them in its settings.")}
        </p>
      )}
    </>
  );
}
