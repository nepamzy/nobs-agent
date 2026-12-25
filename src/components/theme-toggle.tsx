"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n/language-context";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { tx } = useLanguage();
  // The server can't know the saved theme, so the label waits for the page
  // to be running in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  return (
    <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} className="chip gap-2">
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
      {isDark ? tx("Light mode") : tx("Dark mode")}
    </button>
  );
}
