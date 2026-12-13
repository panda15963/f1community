import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { RaceSchedule } from "@/features/race/components/RaceSchedule";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "레이스 일정",
};

export default async function RacesPage() {
  const races = await getRacesBySeason(CURRENT_F1_SEASON);

  return (
    <div>
      <PageHeader
        title={`${CURRENT_F1_SEASON} 레이스 일정`}
        description="시즌 전체 그랑프리 캘린더와 세션 일정을 확인합니다."
      />
      <RaceSchedule races={races} />
    </div>
  );
}
