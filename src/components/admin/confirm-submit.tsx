"use client";

import type { ReactNode, MouseEvent } from "react";
import { useLanguage } from "@/lib/i18n/language-context";

export function ConfirmSubmit({
  children,
  message,
  className,
  title,
}: {
  children: ReactNode;
  message: string;
  className?: string;
  title?: string;
}) {
  const { tx } = useLanguage();

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (!confirm(tx(message))) {
      e.preventDefault();
    }
  }

  return (
    <button type="submit" onClick={handleClick} className={className} title={title}>
      {children}
    </button>
  );
}
