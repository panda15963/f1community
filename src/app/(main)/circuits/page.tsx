import type { Metadata } from "next";
import { CircuitList } from "@/features/circuit/components/CircuitList";
import { getCircuits } from "@/features/circuit/services/circuitService";

export const metadata: Metadata = {
  title: "Circuits",
};

export default async function CircuitsPage() {
  const circuits = await getCircuits();

  return <CircuitList circuits={circuits} />;
}
