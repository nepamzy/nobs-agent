"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircleQuestion, MessagesSquare, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { openAssistant } from "@/components/site-assistant";
import { useLanguage } from "@/lib/i18n/language-context";
import { isPortalPath } from "@/lib/portal-path";
import { whatsappLink } from "@/lib/whatsapp-link";

const FORMS = [
  "/start",
  "/booking",
  "/contact",
  "/careers/",
  "/review/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/pay/",
  "/partner/",
];

const row = "flex w-full items-start gap-3 rounded-xl p-3 text-start hover:bg-field-strong";

// One way to reach us on a computer, instead of a stack of floating icons.
// Phones have the bottom bar for this.
export function TalkButton() {
  const pathname = usePathname();
  const { tx } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // On a form it would lie over the fields, and the signed-in areas have messages.
  if (isPortalPath(pathname) || FORMS.some((path) => pathname.startsWith(path))) return null;

  const chat = whatsappLink(tx("Hello NOBS AGENT, I want to ask about a project."));

  return (
    <div ref={ref} className="fixed bottom-6 end-6 z-40 hidden lg:block print:hidden">
      {open && (
        <div className="absolute bottom-full end-0 mb-3 w-80 rounded-2xl border border-line bg-raised p-2 shadow-xl shadow-brand/20">
          {chat && (
            <a href={chat} target="_blank" rel="noopener noreferrer" className={row} onClick={() => setOpen(false)}>
              <WhatsAppIcon size={24} className="mt-0.5 text-good" />
              <span>
                <span className="block font-bold">{tx("Chat on WhatsApp")}</span>
                <span className="block text-sm text-muted">{tx("A person on our team replies.")}</span>
              </span>
            </a>
          )}
          <button
            type="button"
            className={row}
            onClick={() => {
              setOpen(false);
              openAssistant();
            }}
          >
            <MessageCircleQuestion size={24} className="mt-0.5 shrink-0 text-accent" />
            <span>
              <span className="block font-bold">{tx("Ask our assistant")}</span>
              <span className="block text-sm text-muted">{tx("Answers right away, day or night.")}</span>
            </span>
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="btn btn-brand shadow-lg shadow-brand/25"
      >
        {open ? <X size={20} /> : <MessagesSquare size={20} />}
        {tx("Talk to us")}
      </button>
    </div>
  );
}
