export interface FantasyDriverPrice {
  driverId: string;
  priceM: number; // in $M
  avgPts: number;
  formTrend: "up" | "steady" | "down";
}

export interface FantasyTeamPrice {
  teamId: string;
  priceM: number;
  avgPts: number;
}

export const FANTASY_BUDGET_CAP_M = 100.0;
export const FANTASY_MAX_DRIVERS = 5;
export const FANTASY_MAX_TEAMS = 2;

export const FANTASY_DRIVER_PRICES: Record<string, FantasyDriverPrice> = {
  norris: { driverId: "norris", priceM: 28.5, avgPts: 31, formTrend: "up" },
  verstappen: { driverId: "verstappen", priceM: 28.0, avgPts: 30, formTrend: "steady" },
  leclerc: { driverId: "leclerc", priceM: 25.5, avgPts: 27, formTrend: "up" },
  piastri: { driverId: "piastri", priceM: 24.5, avgPts: 26, formTrend: "up" },
  hamilton: { driverId: "hamilton", priceM: 23.5, avgPts: 25, formTrend: "steady" },
  russell: { driverId: "russell", priceM: 21.0, avgPts: 22, formTrend: "up" },
  antonelli: { driverId: "antonelli", priceM: 16.5, avgPts: 17, formTrend: "up" },
  alonso: { driverId: "alonso", priceM: 15.0, avgPts: 15, formTrend: "steady" },
  sainz: { driverId: "sainz", priceM: 14.5, avgPts: 15, formTrend: "up" },
  albon: { driverId: "albon", priceM: 12.5, avgPts: 13, formTrend: "steady" },
  gasly: { driverId: "gasly", priceM: 11.5, avgPts: 12, formTrend: "steady" },
  ocon: { driverId: "ocon", priceM: 10.5, avgPts: 11, formTrend: "steady" },
  hulkenberg: { driverId: "hulkenberg", priceM: 10.0, avgPts: 11, formTrend: "up" },
  bearman: { driverId: "bearman", priceM: 9.5, avgPts: 10, formTrend: "up" },
  hadjar: { driverId: "hadjar", priceM: 9.0, avgPts: 10, formTrend: "up" },
  lawson: { driverId: "lawson", priceM: 8.5, avgPts: 9, formTrend: "steady" },
  stroll: { driverId: "stroll", priceM: 8.0, avgPts: 8, formTrend: "down" },
  colapinto: { driverId: "colapinto", priceM: 7.5, avgPts: 9, formTrend: "up" },
  bortoleto: { driverId: "bortoleto", priceM: 7.0, avgPts: 8, formTrend: "up" },
  perez: { driverId: "perez", priceM: 7.0, avgPts: 8, formTrend: "steady" },
  bottas: { driverId: "bottas", priceM: 6.5, avgPts: 7, formTrend: "steady" },
  lindblad: { driverId: "lindblad", priceM: 6.0, avgPts: 7, formTrend: "up" },
};

export const FANTASY_TEAM_PRICES: Record<string, FantasyTeamPrice> = {
  mclaren: { teamId: "mclaren", priceM: 26.5, avgPts: 54 },
  ferrari: { teamId: "ferrari", priceM: 25.0, avgPts: 50 },
  "red-bull": { teamId: "red-bull", priceM: 24.0, avgPts: 46 },
  mercedes: { teamId: "mercedes", priceM: 21.5, avgPts: 41 },
  "aston-martin": { teamId: "aston-martin", priceM: 14.5, avgPts: 24 },
  williams: { teamId: "williams", priceM: 13.0, avgPts: 22 },
  alpine: { teamId: "alpine", priceM: 11.5, avgPts: 18 },
  haas: { teamId: "haas", priceM: 11.0, avgPts: 17 },
  "racing-bulls": { teamId: "racing-bulls", priceM: 10.5, avgPts: 16 },
  audi: { teamId: "audi", priceM: 9.5, avgPts: 15 },
  cadillac: { teamId: "cadillac", priceM: 8.5, avgPts: 13 },
};

export interface FantasyLeagueMember {
  id: string;
  managerName: string;
  teamTitle: string;
  favoriteTeamId: string;
  totalPoints: number;
  lastRoundPts: number;
}

export const SEED_FANTASY_LEAGUE: FantasyLeagueMember[] = [
  { id: "fl-1", managerName: "PapayaTactician", teamTitle: "Undercut Masters GP", favoriteTeamId: "mclaren", totalPoints: 2418, lastRoundPts: 238 },
  { id: "fl-2", managerName: "TifosiMonza99", teamTitle: "Scuderia BoxBox", favoriteTeamId: "ferrari", totalPoints: 2365, lastRoundPts: 224 },
  { id: "fl-3", managerName: "SuperMax33", teamTitle: "RB26 Aero Squad", favoriteTeamId: "red-bull", totalPoints: 2310, lastRoundPts: 215 },
  { id: "fl-4", managerName: "SilverArrowsKR", teamTitle: "Brackley Strategy", favoriteTeamId: "mercedes", totalPoints: 2244, lastRoundPts: 201 },
  { id: "fl-5", managerName: "ApexHunter", teamTitle: "DRS Override Club", favoriteTeamId: "aston-martin", totalPoints: 2178, lastRoundPts: 194 },
];
