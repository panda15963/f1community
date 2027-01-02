import type {
  F1MajorIncident,
  IncidentCategory,
  MemorialEntryTuple,
  MemorialEventType,
} from "./f1HistoryData";

export interface AccidentVenueMeta {
  id: string;
  nameKo: string;
  nameEn: string;
  countryKo: string;
  countryEn: string;
  lat: number;
  lng: number;
  aliases: readonly string[];
}

export type AccidentMapSource = "incident" | "memorial" | "season_dnf";

export interface SeasonRaceAccidentRecord {
  id: string;
  season: number;
  round: number;
  raceName: string;
  date: string;
  circuitId: string;
  circuitName: string;
  country: string;
  lat: number;
  lng: number;
  driverName: string;
  constructorName: string;
  lap: number;
  status: string;
}

export interface AccidentMapEvent {
  id: string;
  source: AccidentMapSource;
  year: number;
  decade: string;
  date: string;
  venueId: string;
  titleKo: string;
  titleEn: string;
  subtitleKo: string;
  subtitleEn: string;
  detailKo?: string;
  detailEn?: string;
  safetyLegacyKo?: string;
  safetyLegacyEn?: string;
  category?: IncidentCategory;
  memorialType?: MemorialEventType;
  gForce?: string;
  dnfStatus?: string;
  dnfLap?: number;
  round?: number;
  /** Original major incident ID when linked to a card in F1HistoryView */
  incidentId?: string;
}

export interface AccidentVenueCluster {
  venue: AccidentVenueMeta;
  events: AccidentMapEvent[];
  incidentCount: number;
  memorialCount: number;
  seasonDnfCount: number;
  minYear: number;
  maxYear: number;
  /** Dominant severity/type for pin color coding */
  pinTone: "fatality" | "turning_point" | "title_collision" | "survival" | "dnf";
}

/**
 * Exact GPS coordinates for 100% of circuits in F1_MAJOR_INCIDENTS,
 * F1_ADDITIONAL_INCIDENTS, and F1_MEMORIAL_ROLL (plus modern GP venues for live season DNF mapping).
 */
export const ACCIDENT_VENUES: readonly AccidentVenueMeta[] = [
  {
    id: "monza",
    nameKo: "몬자 서킷",
    nameEn: "Autodromo Nazionale Monza",
    countryKo: "이탈리아",
    countryEn: "Italy",
    lat: 45.6156,
    lng: 9.2811,
    aliases: ["monza"],
  },
  {
    id: "imola",
    nameKo: "이몰라 서킷",
    nameEn: "Autodromo Enzo e Dino Ferrari (Imola)",
    countryKo: "이탈리아",
    countryEn: "Italy",
    lat: 44.3439,
    lng: 11.7167,
    aliases: ["imola", "enzo e dino ferrari", "tamburello"],
  },
  {
    id: "modena",
    nameKo: "모데나 오토드롬",
    nameEn: "Modena Autodrome",
    countryKo: "이탈리아",
    countryEn: "Italy",
    lat: 44.6333,
    lng: 10.8922,
    aliases: ["modena"],
  },
  {
    id: "nurburgring",
    nameKo: "뉘르부르크링",
    nameEn: "Nürburgring",
    countryKo: "독일",
    countryEn: "Germany",
    lat: 50.3356,
    lng: 6.9475,
    aliases: ["nurburgring", "nordschleife"],
  },
  {
    id: "hockenheimring",
    nameKo: "호켄하임링",
    nameEn: "Hockenheimring",
    countryKo: "독일",
    countryEn: "Germany",
    lat: 49.3278,
    lng: 8.5656,
    aliases: ["hockenheim"],
  },
  {
    id: "spa",
    nameKo: "스파-프랑코르샹",
    nameEn: "Circuit de Spa-Francorchamps",
    countryKo: "벨기에",
    countryEn: "Belgium",
    lat: 50.4372,
    lng: 5.9714,
    aliases: ["spa-francorchamps", "spa"],
  },
  {
    id: "zolder",
    nameKo: "졸더 서킷",
    nameEn: "Circuit Zolder",
    countryKo: "벨기에",
    countryEn: "Belgium",
    lat: 50.9894,
    lng: 5.2569,
    aliases: ["zolder"],
  },
  {
    id: "zandvoort",
    nameKo: "잔드보르트 서킷",
    nameEn: "Circuit Zandvoort",
    countryKo: "네덜란드",
    countryEn: "Netherlands",
    lat: 52.3888,
    lng: 4.5409,
    aliases: ["zandvoort"],
  },
  {
    id: "monaco",
    nameKo: "모나코 몬테카를로",
    nameEn: "Circuit de Monaco",
    countryKo: "모나코",
    countryEn: "Monaco",
    lat: 43.7347,
    lng: 7.4206,
    aliases: ["monaco", "monte carlo"],
  },
  {
    id: "lemans",
    nameKo: "사르트 서킷 (르망)",
    nameEn: "Circuit de la Sarthe, Le Mans",
    countryKo: "프랑스",
    countryEn: "France",
    lat: 47.956,
    lng: 0.2076,
    aliases: ["le mans", "sarthe"],
  },
  {
    id: "reims",
    nameKo: "랭스-괴 서킷",
    nameEn: "Reims-Gueux",
    countryKo: "프랑스",
    countryEn: "France",
    lat: 49.2542,
    lng: 3.9308,
    aliases: ["reims"],
  },
  {
    id: "rouen",
    nameKo: "루앙-레-제사르",
    nameEn: "Rouen-Les-Essarts",
    countryKo: "프랑스",
    countryEn: "France",
    lat: 49.3306,
    lng: 1.0046,
    aliases: ["rouen"],
  },
  {
    id: "charade",
    nameKo: "샤라드 서킷",
    nameEn: "Circuit de Charade",
    countryKo: "프랑스",
    countryEn: "France",
    lat: 45.7472,
    lng: 3.0389,
    aliases: ["charade"],
  },
  {
    id: "paul-ricard",
    nameKo: "폴 리카르 서킷",
    nameEn: "Circuit Paul Ricard",
    countryKo: "프랑스",
    countryEn: "France",
    lat: 43.2506,
    lng: 5.7917,
    aliases: ["paul ricard", "ricard"],
  },
  {
    id: "silverstone",
    nameKo: "실버스톤 서킷",
    nameEn: "Silverstone Circuit",
    countryKo: "영국",
    countryEn: "United Kingdom",
    lat: 52.0786,
    lng: -1.0169,
    aliases: ["silverstone"],
  },
  {
    id: "brands-hatch",
    nameKo: "브랜즈 해치",
    nameEn: "Brands Hatch",
    countryKo: "영국",
    countryEn: "United Kingdom",
    lat: 51.3569,
    lng: 0.2631,
    aliases: ["brands hatch", "brands_hatch"],
  },
  {
    id: "goodwood",
    nameKo: "굿우드 서킷",
    nameEn: "Goodwood Circuit",
    countryKo: "영국",
    countryEn: "United Kingdom",
    lat: 50.8594,
    lng: -0.7592,
    aliases: ["goodwood"],
  },
  {
    id: "mira",
    nameKo: "MIRA 시험 주행장",
    nameEn: "MIRA Proving Ground",
    countryKo: "영국",
    countryEn: "United Kingdom",
    lat: 52.5675,
    lng: -1.4547,
    aliases: ["mira"],
  },
  {
    id: "duxford",
    nameKo: "덕스포드 비행장",
    nameEn: "Duxford Airfield",
    countryKo: "영국",
    countryEn: "United Kingdom",
    lat: 52.0908,
    lng: 0.1319,
    aliases: ["duxford"],
  },
  {
    id: "osterreichring",
    nameKo: "외스터라이히링 (레드불 링)",
    nameEn: "Österreichring / Red Bull Ring",
    countryKo: "오스트리아",
    countryEn: "Austria",
    lat: 47.2197,
    lng: 14.7647,
    aliases: ["osterreichring", "red bull ring", "spielberg", "a1-ring"],
  },
  {
    id: "hungaroring",
    nameKo: "헝가로링",
    nameEn: "Hungaroring",
    countryKo: "헝가리",
    countryEn: "Hungary",
    lat: 47.5789,
    lng: 19.2486,
    aliases: ["hungaroring", "budapest"],
  },
  {
    id: "jerez",
    nameKo: "헤레스 서킷",
    nameEn: "Circuito de Jerez",
    countryKo: "스페인",
    countryEn: "Spain",
    lat: 36.7083,
    lng: -6.0342,
    aliases: ["jerez"],
  },
  {
    id: "montjuic",
    nameKo: "바르셀로나 몬주익 파크",
    nameEn: "Montjuïc Park, Barcelona",
    countryKo: "스페인",
    countryEn: "Spain",
    lat: 41.3664,
    lng: 2.1517,
    aliases: ["montjuic"],
  },
  {
    id: "valencia",
    nameKo: "발렌시아 시가지 서킷",
    nameEn: "Valencia Street Circuit",
    countryKo: "스페인",
    countryEn: "Spain",
    lat: 39.4589,
    lng: -0.3317,
    aliases: ["valencia"],
  },
  {
    id: "ain-diab",
    nameKo: "아인-디아브 (카사블랑카)",
    nameEn: "Ain-Diab Circuit, Casablanca",
    countryKo: "모로코",
    countryEn: "Morocco",
    lat: 33.5786,
    lng: -7.6875,
    aliases: ["ain-diab", "morocco", "casablanca"],
  },
  {
    id: "kyalami",
    nameKo: "키알라미 서킷",
    nameEn: "Kyalami Grand Prix Circuit",
    countryKo: "남아프리카공화국",
    countryEn: "South Africa",
    lat: -25.9994,
    lng: 28.0706,
    aliases: ["kyalami"],
  },
  {
    id: "westmead",
    nameKo: "웨스트미드 서킷",
    nameEn: "Westmead Circuit",
    countryKo: "남아프리카공화국",
    countryEn: "South Africa",
    lat: -29.8117,
    lng: 30.8225,
    aliases: ["westmead"],
  },
  {
    id: "indianapolis",
    nameKo: "인디애나폴리스 모터 스피드웨이",
    nameEn: "Indianapolis Motor Speedway",
    countryKo: "미국",
    countryEn: "United States",
    lat: 39.795,
    lng: -86.2347,
    aliases: ["indianapolis", "indy"],
  },
  {
    id: "watkins-glen",
    nameKo: "왓킨스 글렌",
    nameEn: "Watkins Glen International",
    countryKo: "미국",
    countryEn: "United States",
    lat: 42.3369,
    lng: -76.9272,
    aliases: ["watkins glen", "watkins_glen"],
  },
  {
    id: "montreal",
    nameKo: "몬트리올 질 빌뇌브 서킷",
    nameEn: "Circuit Gilles Villeneuve, Montreal",
    countryKo: "캐나다",
    countryEn: "Canada",
    lat: 45.5,
    lng: -73.5228,
    aliases: ["montreal", "gilles villeneuve", "villeneuve"],
  },
  {
    id: "mexico-city",
    nameKo: "멕시코시티 (막달레나 미슈카)",
    nameEn: "Autódromo Hermanos Rodríguez (Magdalena Mixhuca)",
    countryKo: "멕시코",
    countryEn: "Mexico",
    lat: 19.4042,
    lng: -99.0907,
    aliases: ["magdalena mixhuca", "mexico", "rodriguez"],
  },
  {
    id: "bahrain",
    nameKo: "바레인 인터내셔널 서킷",
    nameEn: "Bahrain International Circuit",
    countryKo: "바레인",
    countryEn: "Bahrain",
    lat: 26.0325,
    lng: 50.5106,
    aliases: ["bahrain", "sakhir"],
  },
  {
    id: "singapore",
    nameKo: "마리나 베이 시가지 서킷",
    nameEn: "Marina Bay Street Circuit",
    countryKo: "싱가포르",
    countryEn: "Singapore",
    lat: 1.2914,
    lng: 103.864,
    aliases: ["marina bay", "marina_bay", "singapore"],
  },
  {
    id: "suzuka",
    nameKo: "스즈카 서킷",
    nameEn: "Suzuka International Racing Course",
    countryKo: "일본",
    countryEn: "Japan",
    lat: 34.8431,
    lng: 136.541,
    aliases: ["suzuka"],
  },
  {
    id: "melbourne",
    nameKo: "멜버른 앨버트 파크",
    nameEn: "Albert Park Circuit, Melbourne",
    countryKo: "호주",
    countryEn: "Australia",
    lat: -37.8497,
    lng: 144.968,
    aliases: ["albert park", "albert_park", "melbourne"],
  },
  {
    id: "adelaide",
    nameKo: "애들레이드 시가지 서킷",
    nameEn: "Adelaide Street Circuit",
    countryKo: "호주",
    countryEn: "Australia",
    lat: -34.9272,
    lng: 138.617,
    aliases: ["adelaide"],
  },
];

const VENUE_BY_ID = new Map<string, AccidentVenueMeta>(
  ACCIDENT_VENUES.map((venue) => [venue.id, venue])
);

function normalizeCircuitKey(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function resolveAccidentVenue(rawCircuit: string): AccidentVenueMeta | null {
  const norm = normalizeCircuitKey(rawCircuit);
  if (!norm) return null;

  for (const venue of ACCIDENT_VENUES) {
    if (venue.id === norm) return venue;
    for (const alias of venue.aliases) {
      if (norm.includes(alias)) return venue;
    }
  }
  return null;
}

/**
 * Splits multi-circuit strings (e.g. "Reims · Nürburgring · Ain-Diab (Morocco)")
 * into all matching AccidentVenueMeta entries.
 */
export function resolveAllAccidentVenues(rawCircuit: string): AccidentVenueMeta[] {
  const parts = rawCircuit
    .split("·")
    .map((p) => p.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const resolved: AccidentVenueMeta[] = [];

  for (const part of parts) {
    const match = resolveAccidentVenue(part);
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      resolved.push(match);
    }
  }

  if (resolved.length === 0) {
    const whole = resolveAccidentVenue(rawCircuit);
    if (whole) resolved.push(whole);
  }

  return resolved;
}

export function yearToDecade(year: number): string {
  const base = Math.floor(year / 10) * 10;
  return `${base}s`;
}

export function buildArchiveMapEvents(
  incidents: readonly F1MajorIncident[],
  memorialRoll: readonly MemorialEntryTuple[]
): AccidentMapEvent[] {
  const events: AccidentMapEvent[] = [];

  for (const inc of incidents) {
    const venues = resolveAllAccidentVenues(inc.circuitEn);
    for (const venue of venues) {
      events.push({
        id: `inc:${inc.id}:${venue.id}`,
        source: "incident",
        year: inc.year,
        decade: inc.decade,
        date: inc.date,
        venueId: venue.id,
        titleKo: inc.titleKo,
        titleEn: inc.titleEn,
        subtitleKo: inc.driversKo,
        subtitleEn: inc.driversEn,
        detailKo: inc.whatHappenedKo,
        detailEn: inc.whatHappenedEn,
        safetyLegacyKo: inc.safetyLegacyKo,
        safetyLegacyEn: inc.safetyLegacyEn,
        category: inc.category,
        gForce: inc.gForce,
        incidentId: inc.id,
      });
    }
  }

  for (const [year, date, driver, constructor, circuit, eventType] of memorialRoll) {
    const venue = resolveAccidentVenue(circuit);
    if (!venue) continue;
    events.push({
      id: `mem:${date}:${driver}:${venue.id}`,
      source: "memorial",
      year,
      decade: yearToDecade(year),
      date,
      venueId: venue.id,
      titleKo: `${driver} (${year})`,
      titleEn: `${driver} (${year})`,
      subtitleKo: `${constructor} · ${circuit}`,
      subtitleEn: `${constructor} · ${circuit}`,
      memorialType: eventType,
    });
  }

  return events;
}

export function buildSeasonDnfClustersInput(
  records: readonly SeasonRaceAccidentRecord[]
): {
  events: AccidentMapEvent[];
  dynamicVenues: Map<string, AccidentVenueMeta>;
} {
  const events: AccidentMapEvent[] = [];
  const dynamicVenues = new Map<string, AccidentVenueMeta>();

  for (const rec of records) {
    const known =
      resolveAccidentVenue(rec.circuitId) ??
      resolveAccidentVenue(rec.circuitName);

    let venueId: string;
    if (known) {
      venueId = known.id;
    } else {
      venueId = `dyn:${rec.circuitId || normalizeCircuitKey(rec.circuitName).replace(/\s+/g, "-")}`;
      if (!dynamicVenues.has(venueId)) {
        dynamicVenues.set(venueId, {
          id: venueId,
          nameKo: rec.circuitName,
          nameEn: rec.circuitName,
          countryKo: rec.country,
          countryEn: rec.country,
          lat: rec.lat,
          lng: rec.lng,
          aliases: [rec.circuitId],
        });
      }
    }

    events.push({
      id: `dnf:${rec.id}`,
      source: "season_dnf",
      year: rec.season,
      decade: yearToDecade(rec.season),
      date: rec.date,
      venueId,
      titleKo: `${rec.driverName} — ${rec.status}`,
      titleEn: `${rec.driverName} — ${rec.status}`,
      subtitleKo: `R${rec.round} ${rec.raceName} · ${rec.constructorName} (Lap ${rec.lap})`,
      subtitleEn: `R${rec.round} ${rec.raceName} · ${rec.constructorName} (Lap ${rec.lap})`,
      dnfStatus: rec.status,
      dnfLap: rec.lap,
      round: rec.round,
    });
  }

  return { events, dynamicVenues };
}

export function clusterEventsByVenue(
  events: readonly AccidentMapEvent[],
  dynamicVenues?: ReadonlyMap<string, AccidentVenueMeta>
): AccidentVenueCluster[] {
  const grouped = new Map<string, AccidentMapEvent[]>();

  for (const ev of events) {
    const list = grouped.get(ev.venueId);
    if (list) list.push(ev);
    else grouped.set(ev.venueId, [ev]);
  }

  const clusters: AccidentVenueCluster[] = [];

  for (const [venueId, list] of grouped.entries()) {
    const venue = VENUE_BY_ID.get(venueId) ?? dynamicVenues?.get(venueId);
    if (!venue || list.length === 0) continue;

    const sorted = [...list].sort(
      (a, b) => a.year - b.year || a.date.localeCompare(b.date)
    );

    let incidentCount = 0;
    let memorialCount = 0;
    let seasonDnfCount = 0;
    let hasFatality = false;
    let hasTurningPoint = false;
    let hasTitleCollision = false;
    let hasSurvival = false;

    for (const item of sorted) {
      if (item.source === "incident") {
        incidentCount += 1;
        if (item.category === "fatality") hasFatality = true;
        else if (item.category === "turning_point") hasTurningPoint = true;
        else if (item.category === "title_collision") hasTitleCollision = true;
        else if (item.category === "survival") hasSurvival = true;
      } else if (item.source === "memorial") {
        memorialCount += 1;
        hasFatality = true;
      } else {
        seasonDnfCount += 1;
      }
    }

    const pinTone: AccidentVenueCluster["pinTone"] = hasFatality
      ? "fatality"
      : hasTurningPoint
        ? "turning_point"
        : hasTitleCollision
          ? "title_collision"
          : hasSurvival
            ? "survival"
            : "dnf";

    clusters.push({
      venue,
      events: sorted,
      incidentCount,
      memorialCount,
      seasonDnfCount,
      minYear: sorted[0].year,
      maxYear: sorted[sorted.length - 1].year,
      pinTone,
    });
  }

  return clusters.sort(
    (a, b) =>
      b.events.length - a.events.length ||
      b.memorialCount - a.memorialCount ||
      a.venue.nameEn.localeCompare(b.venue.nameEn)
  );
}
