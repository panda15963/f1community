"use client";

import { SUPPORTED_LOCALES } from "@/lib/i18n/messages";
import { useI18n } from "@/stores/localeStore";
import { cn } from "@/lib/utils/cn";

export function LanguageToggle() {
  const { locale, isKoreaRegion, setLocale } = useI18n();

  // Only show EN/KO language switcher for Korea IP visitors; non-KR visitors use English only
  if (!isKoreaRegion) return null;

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-md border border-f1-border bg-f1-surface p-0.5 transition-colors dark:border-f1-carbon-border dark:bg-f1-carbon"
    >
      {SUPPORTED_LOCALES.map((item) => {
        const active = locale === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLocale(item.code)}
            aria-pressed={active}
            title={item.label}
            className={cn(
              "cursor-pointer rounded px-2 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors",
              active
                ? "bg-f1-carbon text-white dark:bg-white dark:text-f1-carbon"
                : "text-f1-text-muted hover:text-f1-text dark:text-zinc-400 dark:hover:text-white"
            )}
          >
            {item.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
