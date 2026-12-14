"use client";

import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { useI18n } from "@/stores/localeStore";
import type { Circuit } from "../types/circuit";
import { CircuitCard } from "./CircuitCard";
import { CircuitWorldMap } from "./CircuitWorldMap";

interface CircuitListProps {
  circuits: Circuit[];
}

export function CircuitList({ circuits }: CircuitListProps) {
  const { t } = useI18n();
  const [selectedCircuitId, setSelectedCircuitId] = useState<string | null>(
    circuits[0]?.id ?? null
  );

  return (
    <div>
      <PageHeader
        eyebrow={t.circuits.eyebrow}
        title={t.circuits.title}
        description={t.circuits.description}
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
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {circuits.map((circuit) => (
              <CircuitCard
                key={circuit.id}
                circuit={circuit}
                isSelected={circuit.id === selectedCircuitId}
                onSelect={() => setSelectedCircuitId(circuit.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
