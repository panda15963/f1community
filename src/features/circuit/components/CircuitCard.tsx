"use client";

import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { getCircuitTrackPath } from "../constants/trackPaths";
import type { Circuit } from "../types/circuit";

interface CircuitCardProps {
  circuit: Circuit;
  isSelected?: boolean;
  onSelect?: () => void;
}

export function CircuitCard({
  circuit,
  isSelected = false,
  onSelect,
}: CircuitCardProps) {
  const { t } = useI18n();
  const raceDistance = (circuit.lengthKm * circuit.laps).toFixed(1);
  const trackPath = getCircuitTrackPath(circuit.id);

  return (
    <Card
      variant={isSelected ? "red" : "bracket"}
      onClick={onSelect}
      className={cn(
        "flex flex-col justify-between p-5",
        onSelect ? "cursor-pointer hover:-translate-y-0.5" : undefined
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-xs font-bold tracking-[0.12em] text-f1-red uppercase">
              {circuit.country}
            </p>
            <h2 className="mt-1 font-display text-lg font-black text-f1-text">
              {circuit.name}
            </h2>
            <p className="mt-0.5 text-xs text-f1-text-secondary">
              {circuit.city}
            </p>
          </div>
          {isSelected ? (
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-f1-red" />
          ) : null}
        </div>

        {/* Circuit Silhouette Preview */}
        <div className="f1-telemetry-grid mt-4 flex items-center justify-center rounded-lg border border-f1-border bg-f1-bg-alt px-4 py-3">
          <svg
            viewBox="0 0 156 88"
            className="h-16 w-full max-w-[160px]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d={trackPath}
              stroke="#E10600"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Telemetry Specs */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-f1-border pt-3.5 text-xs">
          <div>
            <dt className="text-[11px] text-f1-text-muted">{t.circuits.length}</dt>
            <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
              {circuit.lengthKm.toFixed(3)} km
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-f1-text-muted">{t.circuits.laps}</dt>
            <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
              {circuit.laps}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-f1-text-muted">
              {t.circuits.raceDistance}
            </dt>
            <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
              {raceDistance} km
            </dd>
          </div>
        </dl>
      </div>

      {circuit.lapRecord ? (
        <div className="mt-4 rounded-md bg-f1-bg-alt px-3 py-2 text-xs">
          <span className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
            {t.circuits.lapRecord}
          </span>
          <div className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
            {circuit.lapRecord}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
