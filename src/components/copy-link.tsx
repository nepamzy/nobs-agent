"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** A long address, or another line to pass on, with a button that copies it. */
export function CopyLink({ link, label, button = "Copy the link" }: { link: string; label: string; button?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Some browsers refuse. The address is there to select by hand.
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        readOnly
        value={link}
        aria-label={label}
        onFocus={(event) => event.currentTarget.select()}
        className="input flex-1"
      />
      <button type="button" onClick={copy} className="btn btn-brand">
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        <span aria-live="polite">{copied ? "Copied" : button}</span>
      </button>
    </div>
  );
}
