"use client";

import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { LiveRadioPlayer } from "./LiveRadioPlayer";
import { TeamRadioConsole } from "./TeamRadioConsole";

type RadioHubTab = "team" | "live";

export function RadioHub() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<RadioHubTab>("team");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.radio.eyebrow}
        title={t.radio.hubTitle}
        description={t.radio.hubDescription}
        actions={
          <div
            role="tablist"
            aria-label={t.radio.hubTitle}
            className="inline-flex w-full rounded-lg border border-f1-border bg-f1-surface p-1 sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "team"}
              onClick={() => setActiveTab("team")}
              className={cn(
                "flex-1 cursor-pointer rounded-md px-3.5 py-2 font-display text-xs font-bold tracking-wider uppercase transition-colors sm:flex-none",
                activeTab === "team"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.radio.tabTeam}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "live"}
              onClick={() => setActiveTab("live")}
              className={cn(
                "flex-1 cursor-pointer rounded-md px-3.5 py-2 font-display text-xs font-bold tracking-wider uppercase transition-colors sm:flex-none",
                activeTab === "live"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.radio.tabLive}
            </button>
          </div>
        }
      />

      {activeTab === "team" ? (
        <TeamRadioConsole embedded />
      ) : (
        <LiveRadioPlayer />
      )}
    </div>
  );
}
