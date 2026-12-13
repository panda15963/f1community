import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { CircuitList } from "@/features/circuit/components/CircuitList";
import { getCircuits } from "@/features/circuit/services/circuitService";

export const metadata: Metadata = {
  title: "서킷",
};

export default async function CircuitsPage() {
  const circuits = await getCircuits();

  return (
    <div>
      <PageHeader
        title="서킷"
        description="그랑프리가 개최되는 전 세계 F1 서킷 정보입니다."
      />
      <CircuitList circuits={circuits} />
    </div>
  );
}
