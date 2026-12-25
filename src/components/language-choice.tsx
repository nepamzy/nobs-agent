"use client";

import { languages } from "@/lib/i18n/translations";
import { useLanguage } from "@/lib/i18n/language-context";

export function LanguageChoice() {
  const { language, setLanguage, tx } = useLanguage();
  return (
    <div role="group" aria-label={tx("Language")} className="flex flex-wrap gap-2">
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={l.code === language}
          onClick={() => setLanguage(l.code)}
          className="chip"
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
