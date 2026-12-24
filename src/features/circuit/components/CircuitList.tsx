"use client";

import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { Circuit } from "../types/circuit";
import { CircuitCard } from "./CircuitCard";
import type { TrackRenderMode } from "./CircuitTrackVisualizer";
import { CircuitWorldMap } from "./CircuitWorldMap";

interface CircuitListProps {
  circuits: Circuit[];
}

export function CircuitList({ circuits }: CircuitListProps) {
  const { locale, t } = useI18n();
  const isKo = locale === "ko";
  const [selectedCircuitId, setSelectedCircuitId] = useState<string | null>(
    circuits[0]?.id ?? null
  );
  const [trackMode, setTrackMode] = useState<TrackRenderMode>("gps");

  const trackModes: Array<{ id: TrackRenderMode; label: string }> = [
    { id: "gps", label: isKo ? "GPS 중계" : "GPS Sectors" },
    { id: "isometric", label: isKo ? "3D 일러스트" : "3D Isometric" },
    { id: "openf1", label: isKo ? "OpenF1 실측" : "OpenF1 Live" },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t.circuits.eyebrow}
        title={t.circuits.title}
        description={t.circuits.description}
        actions={
          <div
            role="tablist"
            aria-label={isKo ? "서킷 그래픽 모드" : "Circuit graphic mode"}
            className="inline-flex w-full rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold sm:w-auto"
          >
            {trackModes.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={trackMode === item.id}
                onClick={() => setTrackMode(item.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-md px-3 py-1.5 tracking-wide uppercase transition-colors sm:flex-none",
                  trackMode === item.id
                    ? "bg-f1-red text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      {circuits.length === 0 ? (
        <EmptyState
          title={t.circuits.emptyTitle}
          description={t.circuits.emptyDesc}
        />
      ) : (
        <>
          <CircuitWorldMap
            circuits={circuits}
            selectedCircuitId={selectedCircuitId}
            onSelectCircuit={setSelectedCircuitId}
            trackMode={trackMode}
            onChangeTrackMode={setTrackMode}
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {circuits.map((circuit) => {
              const isSelected = circuit.id === selectedCircuitId;
              // In OpenF1 mode, only fetch live telemetry for the active/selected card
              // (plus detail panel) to avoid bursting 24 simultaneous OpenF1 requests.
              const cardMode: TrackRenderMode =
                trackMode === "openf1" && !isSelected ? "gps" : trackMode;

              return (
                <CircuitCard
                  key={circuit.id}
                  circuit={circuit}
                  isSelected={isSelected}
                  trackMode={cardMode}
                  onSelect={() => setSelectedCircuitId(circuit.id)}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
