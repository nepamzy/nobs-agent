import { ChevronDown } from "lucide-react";
import { T } from "@/lib/i18n/language-context";
import { TERMS_INTRO, TERMS_SECTIONS, TERMS_VERSION_DATE } from "@/lib/terms-content";

// The full terms, under every booking form. Always in English: this is the
// text people agree to. The /terms page has it in other languages.
export function TermsPanel() {
  return (
    <details className="group rounded-xl border-[1.5px] border-line">
      <summary className="flex min-h-13 list-none items-center justify-between gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <T>Read the terms</T>
        <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div tabIndex={0} lang="en" dir="ltr" className="max-h-80 space-y-4 overflow-y-auto border-t border-line px-4 py-4 text-muted">
        {TERMS_INTRO.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {TERMS_SECTIONS.map((section) => (
          <div key={section.number}>
            <p className="font-bold text-fg">
              {section.number}. {section.title}
            </p>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-1">
                {text}
              </p>
            ))}
          </div>
        ))}
        <p>Version dated {TERMS_VERSION_DATE}.</p>
      </div>
    </details>
  );
}
