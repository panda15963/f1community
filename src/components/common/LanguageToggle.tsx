"use client";

import { SUPPORTED_LOCALES } from "@/lib/i18n/messages";
import { useI18n } from "@/stores/localeStore";
import { cn } from "@/lib/utils/cn";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-md border border-f1-carbon-border bg-f1-carbon p-0.5"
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
                ? "bg-white text-f1-carbon"
                : "text-zinc-400 hover:text-white"
            )}
          >
            {item.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
