export const languages = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
  { code: "pt", label: "Português", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "zh", label: "中文", dir: "ltr" },
] as const;

export type LanguageCode = (typeof languages)[number]["code"];

// What one language needs: `ui` holds short interface texts by key, `text`
// holds page copy by its English wording. English is the fallback for both,
// and the only one shipped with every page. The rest load when chosen.
export type Dictionary = {
  ui: Record<string, string>;
  text: Record<string, string>;
};
