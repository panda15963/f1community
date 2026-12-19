"use client";

import { useI18n } from "@/stores/localeStore";
import { useTheme } from "@/stores/themeStore";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();

  const handleToggle = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={`${t.theme.label} (${t.theme.light} / ${t.theme.dark})`}
      aria-label={`${t.theme.label} (${t.theme.light} / ${t.theme.dark})`}
      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-f1-border bg-f1-surface text-f1-text-secondary transition-colors hover:border-f1-red hover:text-f1-text dark:border-f1-carbon-border dark:bg-f1-carbon dark:text-zinc-200 dark:hover:text-white"
    >
      {/* Shown in dark mode (click switches to light) */}
      <svg
        className="hidden h-3.5 w-3.5 text-amber-400 dark:block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>

      {/* Shown in light mode (click switches to dark) */}
      <svg
        className="block h-3.5 w-3.5 dark:hidden"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
