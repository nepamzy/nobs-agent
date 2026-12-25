"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { useLanguage, type TextValues } from "@/lib/i18n/language-context";
import { whatsappLink } from "@/lib/whatsapp-link";

// Opens a WhatsApp chat with NOBS AGENT, with the first message already
// written. Without a usable number it leads to the contact page instead of a
// dead link.
export function WhatsAppLink({
  message,
  values,
  children,
  className = "",
  iconSize = 20,
  onClick,
}: {
  /** In English here. It is sent in the visitor's own language, and so are the values. */
  message?: string;
  /** What to put in for {words} in the message. */
  values?: TextValues;
  children?: ReactNode;
  className?: string;
  iconSize?: number;
  onClick?: () => void;
}) {
  const { tx } = useLanguage();
  const href = whatsappLink(message && tx(message, values));
  return (
    <a
      href={href ?? "/contact"}
      {...(href ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
      onClick={onClick}
    >
      <WhatsAppIcon size={iconSize} />
      {children ?? tx("Chat on WhatsApp")}
    </a>
  );
}
