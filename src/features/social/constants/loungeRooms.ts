import { SEED_TEAMS } from "@/lib/data/f1SeedData";

export interface LoungeChatRoom {
  id: string;
  category: "general" | "team";
  nameKo: string;
  nameEn: string;
  descriptionKo: string;
  descriptionEn: string;
  colorHex: string;
  teamId?: string;
}

export const GENERAL_LOUNGE_ROOMS: LoungeChatRoom[] = [
  {
    id: "global-race-weekend",
    category: "general",
    nameKo: "레이스 라이브 중계방",
    nameEn: "Live Race Watchroom",
    descriptionKo: "예선·스프린트·결승 실시간 응원 & 피트 전략 토크",
    descriptionEn: "Real-time Qualifying, Sprint & Grand Prix watch party",
    colorHex: "#E10600",
  },
  {
    id: "paddock-free-talk",
    category: "general",
    nameKo: "자유 패독 수다방",
    nameEn: "Paddock Free Talk",
    descriptionKo: "F1 루머, 직관 후기, 드라이버 밈까지 자유롭게 소통",
    descriptionEn: "F1 rumors, paddock memes, race travel & daily banter",
    colorHex: "#F59E0B",
  },
  {
    id: "tech-strategy-room",
    category: "general",
    nameKo: "테크 · 규정 토론방",
    nameEn: "Tech & Strategy Room",
    descriptionKo: "2026 액티브 에어로·하이브리드 PU·타이어 전략 심층 토론",
    descriptionEn: "2026 active aero, hybrid PU & stint telemetry deep dives",
    colorHex: "#06B6D4",
  },
];

export const TEAM_LOUNGE_ROOMS: LoungeChatRoom[] = SEED_TEAMS.map((team) => ({
  id: `team-${team.id}`,
  category: "team",
  nameKo: `${team.name} 팬 라운지`,
  nameEn: `${team.name} Fan Room`,
  descriptionKo: `${team.fullName} 응원 팬 전용 실시간 채팅방`,
  descriptionEn: `Live fan lounge for ${team.fullName} supporters`,
  colorHex: team.colorHex,
  teamId: team.id,
}));

export const ALL_LOUNGE_ROOMS: LoungeChatRoom[] = [
  ...GENERAL_LOUNGE_ROOMS,
  ...TEAM_LOUNGE_ROOMS,
];

export function getLoungeRoomById(roomId: string): LoungeChatRoom {
  return (
    ALL_LOUNGE_ROOMS.find((room) => room.id === roomId) ??
    GENERAL_LOUNGE_ROOMS[0]
  );
}
