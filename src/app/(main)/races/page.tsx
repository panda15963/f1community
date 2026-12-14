import type { Metadata } from "next";
import { RaceSchedule } from "@/features/race/components/RaceSchedule";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";

export const metadata: Metadata = {
  title: "Schedule",
};

export default async function RacesPage() {
  const races = await getRacesBySeason(CURRENT_F1_SEASON);

  return <RaceSchedule races={races} />;
}
