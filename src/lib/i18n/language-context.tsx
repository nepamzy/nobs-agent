"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { localeOf, shortDate } from "@/lib/dates";
import { languages, type Dictionary, type LanguageCode } from "./translations";
import english from "./ui/en";

const COOKIE_NAME = "nobs_lang";

/** What goes in for {words} in a text. Package names are translated and dates written the local way. */
export type TextValues = Record<string, string | number | Date>;

const EMPTY: Dictionary = { ui: {}, text: {} };

const loaders: Record<Exclude<LanguageCode, "en">, () => Promise<{ default: Dictionary }>> = {
  fr: () => import("./dictionaries/fr"),
  es: () => import("./dictionaries/es"),
  pt: () => import("./dictionaries/pt"),
  ar: () => import("./dictionaries/ar"),
  zh: () => import("./dictionaries/zh"),
};

type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  /** Short interface text by key, from src/lib/i18n/ui. */
  t: (key: string) => string;
  /** Page copy by its English wording, from src/lib/i18n/site and pricing. */
  tx: (text: string, values?: TextValues) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function isValidLanguage(value: string | null): value is LanguageCode {
  return languages.some((l) => l.code === value);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ language: LanguageCode; dictionary: Dictionary }>({
    language: "en",
    dictionary: EMPTY,
  });

  // The language and its words change together, so nobody sees a page that
  // is half in one language. If the words can't be fetched (no signal), the
  // page stays as it is.
  const show = useCallback(async (code: LanguageCode) => {
    if (code === "en") {
      setState({ language: "en", dictionary: EMPTY });
      return;
    }
    try {
      const { default: dictionary } = await loaders[code]();
      setState({ language: code, dictionary });
    } catch {
      // Keep the current language.
    }
  }, []);

  // The server always sends English. A saved choice is applied once the page
  // is running in the browser.
  useEffect(() => {
    const saved = readCookie(COOKIE_NAME);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isValidLanguage(saved) && saved !== "en") void show(saved);
  }, [show]);

  const { language, dictionary } = state;

  useEffect(() => {
    const meta = languages.find((l) => l.code === language);
    document.documentElement.dir = meta?.dir ?? "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (code: LanguageCode) => {
      document.cookie = `${COOKIE_NAME}=${code}; path=/; max-age=${60 * 60 * 24 * 365}`;
      void show(code);
    },
    [show],
  );

  const t = useCallback((key: string) => dictionary.ui[key] ?? english[key] ?? key, [dictionary]);

  const tx = useCallback(
    (text: string, values?: TextValues) => {
      const translated = dictionary.text[text] ?? text;
      if (!values) return translated;
      return translated.replace(/\{(\w+)\}/g, (whole, name: string) => {
        const value = values[name];
        if (value === undefined) return whole;
        const shown = value instanceof Date ? shortDate(value, localeOf(language)) : (dictionary.text[value] ?? String(value));
        // In Arabic, two invisible marks keep ₦9,000 or an address from turning around.
        return language === "ar" ? `\u2068${shown}\u2069` : shown;
      });
    },
    [dictionary, language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tx }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

/** Translated text for server components: <T>Start a project</T> */
export function T({ children, values }: { children: string; values?: TextValues }) {
  return <>{useLanguage().tx(children, values)}</>;
}
