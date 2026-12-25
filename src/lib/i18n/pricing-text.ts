import { useLanguage } from "@/lib/i18n/language-context";

// The package catalogue (names, bullets, AI tiers) is translated by hand in
// src/lib/i18n/pricing, keyed by the exact English text in
// src/lib/data/pricing-detailed.ts and ai-automation-pricing.ts. Those files
// stay the single source of the English copy. Change an English string there
// and the page shows English for it until the language files are updated
// (scripts/check-translations.ts lists any gaps).
export function usePricingText(): (text: string) => string {
  return useLanguage().tx;
}
