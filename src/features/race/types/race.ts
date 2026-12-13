export type RaceStatus = "upcoming" | "live" | "completed";

export interface Race {
  id: string;
  season: number;
  round: number;
  name: string;
  circuitId: string;
  circuitName: string;
  country: string;
  raceDate: string;
  status: RaceStatus;
}
