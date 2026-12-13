import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { TeamList } from "@/features/team/components/TeamList";
import { getTeams } from "@/features/team/services/teamService";

export const metadata: Metadata = {
  title: "팀",
};

export default async function TeamsPage() {
  const teams = await getTeams();

  return (
    <div>
      <PageHeader
        title="컨스트럭터 팀"
        description="F1 참가 팀 정보와 컨스트럭터 챔피언십 현황입니다."
      />
      <TeamList teams={teams} />
    </div>
  );
}
