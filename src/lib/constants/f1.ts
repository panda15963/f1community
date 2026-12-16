export const CURRENT_F1_SEASON = 2026;
export const NEXT_F1_SEASON = 2027;
export const DEFAULT_AVATAR_URL = "/icons/f1-app-icon.svg";

export const NEXT_SEASON_OPENER = {
  id: "2027-r01-bahrain",
  season: NEXT_F1_SEASON,
  round: 1,
  name: "Bahrain Grand Prix",
  circuitId: "bahrain",
  circuitName: "Bahrain International Circuit",
  country: "Bahrain",
  raceDate: "2027-03-14",
  lightsOutIso: "2027-03-14T15:00:00Z",
  lengthKm: "5.412 km",
  laps: 57,
  lapRecord: "1:31.447",
} as const;

export const POST_CATEGORIES = [
  { id: "general", label: "자유" },
  { id: "race", label: "레이스 토론" },
  { id: "news", label: "뉴스" },
  { id: "tech", label: "테크/전략" },
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number]["id"];
