export interface RacePredictionInput {
  raceId: string;
  poleDriverId: string;
  p1DriverId: string;
  p2DriverId: string;
  p3DriverId: string;
  fastestLapDriverId: string;
}

export interface PredictionLeaderboardEntry {
  userId: string;
  nickname: string;
  favoriteTeamId?: string;
  points: number;
  exactPodiums: number;
}
