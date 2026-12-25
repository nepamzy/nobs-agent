"use client";

import { MessageCircle } from "lucide-react";
import { openAssistant } from "@/components/site-assistant";
import { useLanguage } from "@/lib/i18n/language-context";

/** Opens the assistant on this site, as a sample of the one we would build for them. */
export function TryAssistant({ className = "btn btn-line" }: { className?: string }) {
  const { tx } = useLanguage();
  return (
    <button type="button" onClick={() => openAssistant()} className={className}>
      <MessageCircle size={20} aria-hidden="true" />
      {tx("Try the one on this site")}
    </button>
  );
}
