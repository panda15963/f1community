import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { CircuitList } from "@/features/circuit/components/CircuitList";
import { getCircuits } from "@/features/circuit/services/circuitService";

export const metadata: Metadata = {
  title: "Circuits",
};

async function CircuitsContent() {
  const circuits = await getCircuits();
  return <CircuitList circuits={circuits} />;
}

export default function CircuitsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <CircuitsContent />
    </Suspense>
  );
}
