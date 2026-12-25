import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoadingSkeleton } from "@/components/common/PageLoadingSkeleton";
import { HeadToHeadCompareView } from "@/features/compare/components/HeadToHeadCompareView";
import { getDrivers } from "@/features/driver/services/driverService";
import { getTeams } from "@/features/team/services/teamService";

export const metadata: Metadata = {
  title: "Head-to-Head Compare | F1 Community",
  description:
    "Compare 2026 Formula 1 drivers and constructors side-by-side with radar telemetry and career stats.",
};

async function CompareContent() {
  const [drivers, teams] = await Promise.all([getDrivers(), getTeams()]);
  return <HeadToHeadCompareView drivers={drivers} teams={teams} />;
}

export default function ComparePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <CompareContent />
    </Suspense>
  );
}
