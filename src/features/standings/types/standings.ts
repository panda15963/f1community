export type DecadeId =
  | "2020s"
  | "2010s"
  | "2000s"
  | "1990s"
  | "1980s"
  | "1970s"
  | "1960s"
  | "1950s";

export interface DecadeDefinition {
  id: DecadeId;
  labelEn: string;
  labelKo: string;
  rangeLabel: string;
  startYear: number;
  endYear: number;
  eraTitleEn: string;
  eraTitleKo: string;
  years: number[];
}

export interface HistoricalSeasonSummary {
  season: number;
  decade: DecadeId;
  wdcDriver: string;
  wdcNationality: string;
  wdcTeam: string;
  wdcTeamColor: string;
  wdcPoints: number;
  wdcWins: number;
  wccTeam: string | null;
  wccTeamColor: string | null;
  wccPoints: number | null;
}

export interface DriverStandingRow {
  position: number;
  driverId: string;
  localDriverId?: string;
  code: string;
  number: string;
  name: string;
  nationality: string;
  teamId: string;
  localTeamId?: string;
  teamName: string;
  teamColor: string;
  points: number;
  wins: number;
}

export interface ConstructorStandingRow {
  position: number;
  teamId: string;
  localTeamId?: string;
  name: string;
  nationality: string;
  teamColor: string;
  points: number;
  wins: number;
}

export interface RaceWinnerRow {
  round: number;
  raceName: string;
  circuitName: string;
  country: string;
  date: string;
  winnerName: string;
  winnerCode: string;
  teamName: string;
  teamColor: string;
  laps: string;
  time: string;
}

export interface SeasonStandingsBundle {
  season: number;
  source: "jolpica" | "local" | "archive";
  drivers: DriverStandingRow[];
  constructors: ConstructorStandingRow[];
  raceResults: RaceWinnerRow[];
}

export const FIRST_F1_SEASON = 1950;
export const FIRST_WCC_SEASON = 1958;
