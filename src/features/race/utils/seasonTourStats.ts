import { SEED_CIRCUITS } from "@/lib/data/f1SeedData";
import {
  haversineKm,
  resolveRaceCoordinates,
  type GeoPoint,
} from "../data/historicCircuitCoords";
import type { Race } from "../types/race";

const EARTH_CIRCUMFERENCE_KM = 40_075;
const FIA_STANDARD_GP_DISTANCE_KM = 305.5;
const MONACO_GP_DISTANCE_KM = 260.3;

export interface SeasonMappedRound {
  race: Race;
  coords: GeoPoint;
  legDistanceKm: number;
  cumulativeDistanceKm: number;
  laps: number | null;
  raceDistanceKm: number;
  isRaceDistanceEstimated: boolean;
}

export interface SeasonTourSummary {
  rounds: SeasonMappedRound[];
  totalTravelKm: number;
  earthLaps: number;
  totalRaceDistanceKm: number;
  totalKnownLaps: number;
  hasAllExactRaceDistances: boolean;
  longestLeg: {
    from: SeasonMappedRound;
    to: SeasonMappedRound;
    km: number;
  } | null;
}

const CIRCUIT_BY_ID = new Map(SEED_CIRCUITS.map((c) => [c.id, c]));

const CIRCUIT_MATCH_KEYWORDS: ReadonlyArray<readonly [string, string]> = [
  ["albert park", "albert-park"],
  ["melbourne", "albert-park"],
  ["shanghai", "shanghai"],
  ["suzuka", "suzuka"],
  ["bahrain", "bahrain"],
  ["sakhir", "bahrain"],
  ["jeddah", "jeddah"],
  ["miami", "miami"],
  ["villeneuve", "montreal"],
  ["montreal", "montreal"],
  ["monaco", "monaco"],
  ["monte carlo", "monaco"],
  ["catalunya", "barcelona"],
  ["barcelona", "barcelona"],
  ["red bull ring", "spielberg"],
  ["spielberg", "spielberg"],
  ["silverstone", "silverstone"],
  ["spa-francorchamps", "spa"],
  ["francorchamps", "spa"],
  ["hungaroring", "hungaroring"],
  ["zandvoort", "zandvoort"],
  ["monza", "monza"],
  ["madrid", "madrid"],
  ["madring", "madrid"],
  ["baku", "baku"],
  ["marina bay", "singapore"],
  ["singapore", "singapore"],
  ["americas", "cota"],
  ["austin", "cota"],
  ["rodriguez", "mexico-city"],
  ["mexico", "mexico-city"],
  ["interlagos", "interlagos"],
  ["jose carlos pace", "interlagos"],
  ["las vegas", "las-vegas"],
  ["lusail", "lusail"],
  ["losail", "lusail"],
  ["yas marina", "yas-marina"],
  ["imola", "imola"],
  ["enzo e dino", "imola"],
  ["portimao", "portimao"],
  ["algarve", "portimao"],
  ["istanbul", "istanbul"],
];

function matchCircuitSpec(race: Race) {
  const direct = CIRCUIT_BY_ID.get(race.circuitId);
  if (direct) return direct;

  const haystack = `${race.circuitId} ${race.circuitName} ${race.name}`.toLowerCase();
  for (const [keyword, id] of CIRCUIT_MATCH_KEYWORDS) {
    if (haystack.includes(keyword)) {
      const found = CIRCUIT_BY_ID.get(id);
      if (found) return found;
    }
  }
  if (/\bspa\b/.test(haystack)) {
    return CIRCUIT_BY_ID.get("spa") ?? null;
  }
  return null;
}

export function computeSeasonTourSummary(races: Race[]): SeasonTourSummary {
  const sorted = [...races].sort((a, b) => a.round - b.round);

  let prevCoords: GeoPoint | null = null;
  let cumulativeDistanceKm = 0;
  let totalRaceDistanceKm = 0;
  let totalKnownLaps = 0;
  let hasAllExactRaceDistances = sorted.length > 0;

  const rounds: SeasonMappedRound[] = sorted.map((race) => {
    const coords = resolveRaceCoordinates(race);
    const legDistanceKm = prevCoords ? haversineKm(prevCoords, coords) : 0;
    prevCoords = coords;
    cumulativeDistanceKm += legDistanceKm;

    const matchedCircuit = matchCircuitSpec(race);
    let laps: number | null = null;
    let raceDistanceKm: number;
    let isRaceDistanceEstimated = false;

    if (matchedCircuit) {
      laps = matchedCircuit.laps;
      raceDistanceKm = Number(
        (matchedCircuit.lengthKm * matchedCircuit.laps).toFixed(1)
      );
      totalKnownLaps += matchedCircuit.laps;
    } else {
      isRaceDistanceEstimated = true;
      hasAllExactRaceDistances = false;
      const isMonaco = /monaco|monte carlo/i.test(
        `${race.circuitName} ${race.name}`
      );
      raceDistanceKm = isMonaco
        ? MONACO_GP_DISTANCE_KM
        : FIA_STANDARD_GP_DISTANCE_KM;
    }

    totalRaceDistanceKm += raceDistanceKm;

    return {
      race,
      coords,
      legDistanceKm,
      cumulativeDistanceKm,
      laps,
      raceDistanceKm,
      isRaceDistanceEstimated,
    };
  });

  let longestLeg: SeasonTourSummary["longestLeg"] = null;
  for (let i = 1; i < rounds.length; i += 1) {
    const km = rounds[i].legDistanceKm;
    if (!longestLeg || km > longestLeg.km) {
      longestLeg = { from: rounds[i - 1], to: rounds[i], km };
    }
  }

  return {
    rounds,
    totalTravelKm: cumulativeDistanceKm,
    earthLaps: cumulativeDistanceKm / EARTH_CIRCUMFERENCE_KM,
    totalRaceDistanceKm: Number(totalRaceDistanceKm.toFixed(1)),
    totalKnownLaps,
    hasAllExactRaceDistances,
    longestLeg,
  };
}
