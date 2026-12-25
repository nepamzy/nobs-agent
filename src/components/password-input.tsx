"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

/** A password field with an eye to see what was typed. The same one everywhere. */
export const PasswordInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function PasswordInput({ className = "input", ...props }, ref) {
    const { tx } = useLanguage();
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <input {...props} ref={ref} type={visible ? "text" : "password"} className={`${className} pe-13`} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? tx("Hide password") : tx("Show password")}
          className="absolute end-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-fg"
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
    );
  },
);
