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
  /** Optional key in CIRCUIT_GEO_POLYLINES for drawing the exact track outline on zoom */
  polylineId?: string;
  aliases: readonly string[];
}

export interface AccidentSpotGeo {
  lat: number;
  lng: number;
  spotKo: string;
  spotEn: string;
  shortLabelKo: string;
  shortLabelEn: string;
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
  /** Exact GPS coordinates of the corner/spot where this accident happened */
  spotLat: number;
  spotLng: number;
  spotNameKo: string;
  spotNameEn: string;
  shortLabelKo: string;
  shortLabelEn: string;
  /** True when corner-level GPS precision is available (vs circuit-level) */
  isExactCorner: boolean;
  /** Tailored YouTube search query for this exact accident video */
  videoQuery: string;
  /** Tailored YouTube search query for safety analysis / documentary */
  videoDocQuery: string;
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
  pinTone: "fatality" | "turning_point" | "title_collision" | "survival" | "dnf";
}

/**
 * Exact GPS coordinates for 100% of circuits in F1_MAJOR_INCIDENTS,
 * F1_ADDITIONAL_INCIDENTS, and F1_MEMORIAL_ROLL.
 */
export const ACCIDENT_VENUES: readonly AccidentVenueMeta[] = [
  {
    id: "monza",
    nameKo: "몬자 서킷",
    nameEn: "Autodromo Nazionale Monza",
    countryKo: "이탈리아",
    countryEn: "Italy",
    lat: 45.6216,
    lng: 9.2888,
    polylineId: "monza",
    aliases: ["monza"],
  },
  {
    id: "imola",
    nameKo: "이몰라 서킷",
    nameEn: "Autodromo Enzo e Dino Ferrari (Imola)",
    countryKo: "이탈리아",
    countryEn: "Italy",
    lat: 44.3408,
    lng: 11.7136,
    polylineId: "imola",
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
    lat: 50.365,
    lng: 6.968,
    aliases: ["nurburgring", "nordschleife"],
  },
  {
    id: "hockenheimring",
    nameKo: "호켄하임링",
    nameEn: "Hockenheimring",
    countryKo: "독일",
    countryEn: "Germany",
    lat: 49.334,
    lng: 8.576,
    aliases: ["hockenheim"],
  },
  {
    id: "spa",
    nameKo: "스파-프랑코르샹",
    nameEn: "Circuit de Spa-Francorchamps",
    countryKo: "벨기에",
    countryEn: "Belgium",
    lat: 50.437,
    lng: 5.9686,
    polylineId: "spa",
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
    lat: 52.3881,
    lng: 4.5459,
    polylineId: "zandvoort",
    aliases: ["zandvoort"],
  },
  {
    id: "monaco",
    nameKo: "모나코 몬테카를로",
    nameEn: "Circuit de Monaco",
    countryKo: "모나코",
    countryEn: "Monaco",
    lat: 43.7368,
    lng: 7.4258,
    polylineId: "monaco",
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
    lat: 52.0712,
    lng: -1.0168,
    polylineId: "silverstone",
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
    lat: 47.2228,
    lng: 14.7624,
    polylineId: "spielberg",
    aliases: ["osterreichring", "red bull ring", "spielberg", "a1-ring"],
  },
  {
    id: "hungaroring",
    nameKo: "헝가로링",
    nameEn: "Hungaroring",
    countryKo: "헝가리",
    countryEn: "Hungary",
    lat: 47.583,
    lng: 19.2495,
    polylineId: "hungaroring",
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
    lat: 45.5057,
    lng: -73.5259,
    polylineId: "montreal",
    aliases: ["montreal", "gilles villeneuve", "villeneuve"],
  },
  {
    id: "mexico-city",
    nameKo: "멕시코시티 (막달레나 미슈카)",
    nameEn: "Autódromo Hermanos Rodríguez (Magdalena Mixhuca)",
    countryKo: "멕시코",
    countryEn: "Mexico",
    lat: 19.4017,
    lng: -99.09,
    polylineId: "mexico-city",
    aliases: ["magdalena mixhuca", "mexico", "rodriguez"],
  },
  {
    id: "bahrain",
    nameKo: "바레인 인터내셔널 서킷",
    nameEn: "Bahrain International Circuit",
    countryKo: "바레인",
    countryEn: "Bahrain",
    lat: 26.0315,
    lng: 50.5143,
    polylineId: "bahrain",
    aliases: ["bahrain", "sakhir"],
  },
  {
    id: "singapore",
    nameKo: "마리나 베이 시가지 서킷",
    nameEn: "Marina Bay Street Circuit",
    countryKo: "싱가포르",
    countryEn: "Singapore",
    lat: 1.2907,
    lng: 103.858,
    polylineId: "singapore",
    aliases: ["marina bay", "marina_bay", "singapore"],
  },
  {
    id: "suzuka",
    nameKo: "스즈카 서킷",
    nameEn: "Suzuka International Racing Course",
    countryKo: "일본",
    countryEn: "Japan",
    lat: 34.8436,
    lng: 136.5327,
    polylineId: "suzuka",
    aliases: ["suzuka"],
  },
  {
    id: "melbourne",
    nameKo: "멜버른 앨버트 파크",
    nameEn: "Albert Park Circuit, Melbourne",
    countryKo: "호주",
    countryEn: "Australia",
    lat: -37.846,
    lng: 144.9704,
    polylineId: "albert-park",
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

/**
 * Corner-level exact GPS coordinates for major F1 incidents (keyed by `${incident.id}:${venue.id}`).
 * Anchored directly to real track vertices so zoomed-in satellite view pinpoints the exact corner.
 */
const INCIDENT_SPOT_MAP: Record<string, AccidentSpotGeo> = {
  "1954-marimon:nurburgring": {
    lat: 50.376,
    lng: 6.9522,
    spotKo: "브라이트샤이트 내리막 (Breidscheid)",
    spotEn: "Breidscheid Descent",
    shortLabelKo: "1954 마리몬",
    shortLabelEn: "1954 Marimón",
  },
  "1955-lemans:lemans": {
    lat: 47.956,
    lng: 0.2076,
    spotKo: "메인 그랜드스탠드 · 피트 스트레이트",
    spotEn: "Pit Straight / Main Grandstand",
    shortLabelKo: "1955 르망",
    shortLabelEn: "1955 Le Mans",
  },
  "1955-ascari:monza": {
    lat: 45.6216,
    lng: 9.2857,
    spotKo: "바리안테 아스카리 (구 비알로네 코너)",
    spotEn: "Variante Ascari (Old Vialone)",
    shortLabelKo: "1955 아스카리",
    shortLabelEn: "1955 Ascari",
  },
  "1958-tragic-season:reims": {
    lat: 49.2571,
    lng: 3.9372,
    spotKo: "칼베르 고속 커브 (Courbe du Calvaire)",
    spotEn: "Courbe du Calvaire",
    shortLabelKo: "1958 무소",
    shortLabelEn: "1958 Musso",
  },
  "1958-tragic-season:nurburgring": {
    lat: 50.3608,
    lng: 7.0018,
    spotKo: "플란츠가르텐 구간 (Pflanzgarten)",
    spotEn: "Pflanzgarten Section",
    shortLabelKo: "1958 콜린스",
    shortLabelEn: "1958 Collins",
  },
  "1958-tragic-season:ain-diab": {
    lat: 33.5772,
    lng: -7.6845,
    spotKo: "아인-디아브 해안 고속 구간",
    spotEn: "Ain-Diab Coastal Straight",
    shortLabelKo: "1958 루이스-에반스",
    shortLabelEn: "1958 Lewis-Evans",
  },
  "1960-spa:spa": {
    lat: 50.4316,
    lng: 5.9775,
    spotKo: "구 스파 버네빌 · 말메디 고속 구간",
    spotEn: "Old Spa Burnenville / Malmedy",
    shortLabelKo: "1960 브리스토·스테이시",
    shortLabelEn: "1960 Bristow/Stacey",
  },
  "1961-vontrips:monza": {
    lat: 45.6128,
    lng: 9.2837,
    spotKo: "파라볼리카 진입 브레이킹 구간",
    spotEn: "Parabolica Braking Zone",
    shortLabelKo: "1961 폰 트립스",
    shortLabelEn: "1961 von Trips",
  },
  "1967-bandini:monaco": {
    lat: 43.7368,
    lng: 7.4222,
    spotKo: "항구 시케인 (구 하버 시케인)",
    spotEn: "Harbour Chicane (Nouvelle)",
    shortLabelKo: "1967 반디니",
    shortLabelEn: "1967 Bandini",
  },
  "1968-clark-schlesser:hockenheimring": {
    lat: 49.3358,
    lng: 8.5794,
    spotKo: "숲속 고속 직선 (현 짐 클라크 시케인)",
    spotEn: "Forest Straight (Jim Clark Chicane)",
    shortLabelKo: "1968 짐 클라크",
    shortLabelEn: "1968 Jim Clark",
  },
  "1968-clark-schlesser:rouen": {
    lat: 49.3324,
    lng: 1.0031,
    spotKo: "시스 프레르 내리막 (Six Frères)",
    spotEn: "Six Frères Descent",
    shortLabelKo: "1968 슐레서",
    shortLabelEn: "1968 Schlesser",
  },
  "1970-courage-rindt:zandvoort": {
    lat: 52.3883,
    lng: 4.553,
    spotKo: "터널 오스트 고속 언덕 (Tunnel Oost)",
    spotEn: "Tunnel Oost Crest",
    shortLabelKo: "1970 커리지",
    shortLabelEn: "1970 Courage",
  },
  "1970-courage-rindt:monza": {
    lat: 45.6121,
    lng: 9.2832,
    spotKo: "파라볼리카 진입 좌측 가드레일",
    spotEn: "Parabolica Entry Armco",
    shortLabelKo: "1970 린트",
    shortLabelEn: "1970 Rindt",
  },
  "1973-williamson-cevert:zandvoort": {
    lat: 52.3879,
    lng: 4.5529,
    spotKo: "혼덴블라크 · 터널 오스트 구간",
    spotEn: "Hondenvlak / Tunnel Oost",
    shortLabelKo: "1973 윌리엄슨",
    shortLabelEn: "1973 Williamson",
  },
  "1973-williamson-cevert:watkins-glen": {
    lat: 42.3372,
    lng: -76.9235,
    spotKo: "더 에스 고속 오르막 (The Esses)",
    spotEn: "The Esses (Uphill S-Curves)",
    shortLabelKo: "1973 세베르",
    shortLabelEn: "1973 Cevert",
  },
  "1974-koinigg-1975-stommelen:watkins-glen": {
    lat: 42.3274,
    lng: -76.9219,
    spotKo: "7코너 부트 구간 (The Toe / Turn 7)",
    spotEn: "Turn 7 (The Toe)",
    shortLabelKo: "1974 코이니히",
    shortLabelEn: "1974 Koinigg",
  },
  "1974-koinigg-1975-stommelen:montjuic": {
    lat: 41.3676,
    lng: 2.1544,
    spotKo: "스타트 직선 언덕 정상 (Estadi Crest)",
    spotEn: "Start/Finish Straight Crest",
    shortLabelKo: "1975 슈토멜렌",
    shortLabelEn: "1975 Stommelen",
  },
  "1976-lauda:nurburgring": {
    lat: 50.3711,
    lng: 6.9767,
    spotKo: "베르크베르크 좌측 코너 (Bergwerk)",
    spotEn: "Bergwerk Left-Hander",
    shortLabelKo: "1976 라우다",
    shortLabelEn: "1976 Lauda",
  },
  "1977-pryce:kyalami": {
    lat: -25.9988,
    lng: 28.0714,
    spotKo: "메인 스트레이트 블라인드 언덕",
    spotEn: "Main Straight Blind Crest",
    shortLabelKo: "1977 프라이스",
    shortLabelEn: "1977 Pryce",
  },
  "1978-peterson:monza": {
    lat: 45.6238,
    lng: 9.2818,
    spotKo: "메인 스트레이트 1코너 진입부",
    spotEn: "Start Straight / Approach to T1",
    shortLabelKo: "1978 페테르손",
    shortLabelEn: "1978 Peterson",
  },
  "1981-watson-monza:monza": {
    lat: 45.6313,
    lng: 9.2955,
    spotKo: "레즈모 2 코너 출구 (Lesmo 2)",
    spotEn: "Lesmo 2 Exit",
    shortLabelKo: "1981 왓슨",
    shortLabelEn: "1981 Watson",
  },
  "1982-villeneuve-paletti:zolder": {
    lat: 50.9888,
    lng: 5.2603,
    spotKo: "테를라멘보흐트 (Terlamenbocht)",
    spotEn: "Terlamenbocht Corner",
    shortLabelKo: "1982 빌뇌브",
    shortLabelEn: "1982 Villeneuve",
  },
  "1982-villeneuve-paletti:montreal": {
    lat: 45.5018,
    lng: -73.5233,
    spotKo: "스타트 그리드 메인 스트레이트",
    spotEn: "Starting Grid / Pit Straight",
    shortLabelKo: "1982 팔레티",
    shortLabelEn: "1982 Paletti",
  },
  "1986-deangelis:paul-ricard": {
    lat: 43.2528,
    lng: 5.7924,
    spotKo: "베르리 고속 S커브 (Verrerie Esses)",
    spotEn: "Verrerie High-Speed Esses",
    shortLabelKo: "1986 데 안젤리스",
    shortLabelEn: "1986 de Angelis",
  },
  "1989-berger-imola:imola": {
    lat: 44.3436,
    lng: 11.7082,
    spotKo: "탐부렐로 코너 콘크리트 벽 (Tamburello)",
    spotEn: "Tamburello Concrete Wall",
    shortLabelKo: "1989 베르거",
    shortLabelEn: "1989 Berger",
  },
  "1989-1990-suzuka:suzuka": {
    lat: 34.8455,
    lng: 136.5381,
    spotKo: "카시오 트라이앵글 시케인 & 1코너",
    spotEn: "Casio Triangle Chicane & Turn 1",
    shortLabelKo: "89·90 세나/프로스트",
    shortLabelEn: "89/90 Senna-Prost",
  },
  "1994-imola:imola": {
    lat: 44.3435,
    lng: 11.7079,
    spotKo: "탐부렐로 코너 (세나) · 빌뇌브 커브 (라첸베르거)",
    spotEn: "Tamburello (Senna) & Villeneuve (Ratzenberger)",
    shortLabelKo: "1994 이몰라 비극",
    shortLabelEn: "1994 Imola",
  },
  "1994-1997-schumacher:adelaide": {
    lat: -34.9261,
    lng: 138.6134,
    spotKo: "6코너 이스트 테라스 (East Terrace)",
    spotEn: "Turn 6 (East Terrace)",
    shortLabelKo: "1994 슈마허/힐",
    shortLabelEn: "1994 Schumi/Hill",
  },
  "1994-1997-schumacher:jerez": {
    lat: 36.7119,
    lng: -6.0306,
    spotKo: "6코너 드라이 색 헤어핀 (Dry Sack)",
    spotEn: "Turn 6 (Dry Sack Hairpin)",
    shortLabelKo: "1997 슈마허/빌뇌브",
    shortLabelEn: "1997 Schumi/Villeneuve",
  },
  "1995-hakkinen-adelaide:adelaide": {
    lat: -34.9288,
    lng: 138.6223,
    spotKo: "브루어리 벤드 (Brewery Bend)",
    spotEn: "Brewery Bend",
    shortLabelKo: "1995 하키넨",
    shortLabelEn: "1995 Häkkinen",
  },
  "1998-spa-pileup:spa": {
    lat: 50.4461,
    lng: 5.9634,
    spotKo: "1코너 라 수르스 출구 내리막 (La Source)",
    spotEn: "Turn 1 La Source Exit",
    shortLabelKo: "1998 13중 추돌",
    shortLabelEn: "1998 Pileup",
  },
  "1999-schumacher-silverstone:silverstone": {
    lat: 52.0638,
    lng: -1.0167,
    spotKo: "스토우 코너 타이어 방호벽 (Stowe Corner)",
    spotEn: "Stowe Corner Tyre Barrier",
    shortLabelKo: "1999 슈마허",
    shortLabelEn: "1999 Schumacher",
  },
  "2000-monza-marshal:monza": {
    lat: 45.6298,
    lng: 9.2856,
    spotKo: "바리안테 델라 로지아 시케인 (Roggia)",
    spotEn: "Variante della Roggia Chicane",
    shortLabelKo: "2000 로지아 마샬",
    shortLabelEn: "2000 Roggia",
  },
  "2001-beveridge:melbourne": {
    lat: -37.8442,
    lng: 144.9635,
    spotKo: "3코너 브레이킹 구간 (Turn 3)",
    spotEn: "Turn 3 Braking Zone",
    shortLabelKo: "2001 베버리지",
    shortLabelEn: "2001 Beveridge",
  },
  "2007-kubica:montreal": {
    lat: 45.5128,
    lng: -73.5273,
    spotKo: "10코너 헤어핀 직전 콘크리트 벽 (75G)",
    spotEn: "Approach to Turn 10 Hairpin (75G)",
    shortLabelKo: "2007 쿠비차 75G",
    shortLabelEn: "2007 Kubica 75G",
  },
  "2008-crashgate:singapore": {
    lat: 1.2924,
    lng: 103.8533,
    spotKo: "17코너 방호벽 (Turn 17)",
    spotEn: "Turn 17 Barrier",
    shortLabelKo: "2008 크래시게이트",
    shortLabelEn: "2008 Crashgate",
  },
  "2009-massa:hungaroring": {
    lat: 47.5854,
    lng: 19.2497,
    spotKo: "4코너 진입부 (Turn 4 Approach)",
    spotEn: "Turn 4 Approach",
    shortLabelKo: "2009 마사",
    shortLabelEn: "2009 Massa",
  },
  "2010-webber-valencia:valencia": {
    lat: 39.4573,
    lng: -0.3282,
    spotKo: "12코너 직전 고속 직선 (Turn 12)",
    spotEn: "Turn 12 Braking Straight",
    shortLabelKo: "2010 웨버",
    shortLabelEn: "2010 Webber",
  },
  "2012-spa-start:spa": {
    lat: 50.4459,
    lng: 5.9638,
    spotKo: "1코너 라 수르스 (La Source T1)",
    spotEn: "Turn 1 La Source",
    shortLabelKo: "2012 스파 T1",
    shortLabelEn: "2012 Spa T1",
  },
  "2013-montreal-marshal:montreal": {
    lat: 45.5026,
    lng: -73.5236,
    spotKo: "2코너 세나 S 인근 회수 구역",
    spotEn: "Turn 2 Recovery Zone",
    shortLabelKo: "2013 로빈슨 마샬",
    shortLabelEn: "2013 Marshal",
  },
  "2014-bianchi:suzuka": {
    lat: 34.8445,
    lng: 136.534,
    spotKo: "7코너 던롭 커브 런오프 (Dunlop Curve)",
    spotEn: "Turn 7 Dunlop Curve Run-Off",
    shortLabelKo: "2014 비앙키",
    shortLabelEn: "2014 Bianchi",
  },
  "2016-alonso-melbourne:melbourne": {
    lat: -37.844,
    lng: 144.9637,
    spotKo: "3코너 진입 자갈밭 (Turn 3 · 46G)",
    spotEn: "Turn 3 Gravel Trap (46G)",
    shortLabelKo: "2016 알론소 46G",
    shortLabelEn: "2016 Alonso 46G",
  },
  "2018-spa-halo:spa": {
    lat: 50.4462,
    lng: 5.9632,
    spotKo: "1코너 라 수르스 헤일로 구조 (La Source)",
    spotEn: "Turn 1 La Source (Halo Save)",
    shortLabelKo: "2018 헤일로 구조",
    shortLabelEn: "2018 Halo Save",
  },
  "2020-grosjean:bahrain": {
    lat: 26.0366,
    lng: 50.5129,
    spotKo: "3코너 출구 우측 가드레일 (Turn 3 Exit · 67G)",
    spotEn: "Turn 3 Exit Armco Barrier (67G)",
    shortLabelKo: "2020 그로장 67G",
    shortLabelEn: "2020 Grosjean 67G",
  },
  "2021-verstappen-silverstone:silverstone": {
    lat: 52.0787,
    lng: -1.0115,
    spotKo: "9코너 콥스 코너 외곽 방호벽 (Copse · 51G)",
    spotEn: "Turn 9 Copse Corner Barrier (51G)",
    shortLabelKo: "2021 페르스타펜 51G",
    shortLabelEn: "2021 Verstappen 51G",
  },
  "2021-monza-2022-zhou:monza": {
    lat: 45.6245,
    lng: 9.282,
    spotKo: "1~2코너 레티필로 시케인 (Rettifilo)",
    spotEn: "Turn 1–2 Rettifilo Chicane",
    shortLabelKo: "2021 해밀턴/막스",
    shortLabelEn: "2021 Ham/Ver",
  },
  "2021-monza-2022-zhou:silverstone": {
    lat: 52.0764,
    lng: -1.0216,
    spotKo: "1코너 애비 외곽 펜스 (Abbey T1)",
    spotEn: "Turn 1 Abbey Catch Fence",
    shortLabelKo: "2022 저우관위",
    shortLabelEn: "2022 Zhou",
  },
  "2024-monaco-perez:monaco": {
    lat: 43.7394,
    lng: 7.4272,
    spotKo: "보 리바주 오르막 직선 (Beau Rivage)",
    spotEn: "Beau Rivage Uphill Straight",
    shortLabelKo: "2024 페레스",
    shortLabelEn: "2024 Pérez",
  },
};

/**
 * Corner-level exact GPS coordinates for F1_MEMORIAL_ROLL entries (keyed by `${year}:${driver}`).
 */
const MEMORIAL_SPOT_MAP: Record<string, AccidentSpotGeo> = {
  "1952:Cameron Earl": {
    lat: 52.5675,
    lng: -1.4547,
    spotKo: "MIRA 고속 주행 트랙",
    spotEn: "MIRA High-Speed Circuit",
    shortLabelKo: "1952 얼",
    shortLabelEn: "1952 Earl",
  },
  "1953:Chet Miller": {
    lat: 39.7896,
    lng: -86.2389,
    spotKo: "인디 500 턴 1 (Turn 1)",
    spotEn: "Indy 500 Turn 1",
    shortLabelKo: "1953 밀러",
    shortLabelEn: "1953 Miller",
  },
  "1953:Carl Scarborough": {
    lat: 39.795,
    lng: -86.2347,
    spotKo: "인디 500 피트 레인 (열사병)",
    spotEn: "Indy 500 Pit Lane (Heat Exhaustion)",
    shortLabelKo: "1953 스카버러",
    shortLabelEn: "1953 Scarborough",
  },
  "1953:Charles de Tornaco": {
    lat: 44.6341,
    lng: 10.8931,
    spotKo: "모데나 오토드롬 북쪽 커브",
    spotEn: "Modena Autodrome North Curve",
    shortLabelKo: "1953 토르나코",
    shortLabelEn: "1953 de Tornaco",
  },
  "1954:Onofre Marimón": {
    lat: 50.376,
    lng: 6.9522,
    spotKo: "브라이트샤이트 내리막 (Breidscheid)",
    spotEn: "Breidscheid Descent",
    shortLabelKo: "1954 마리몬",
    shortLabelEn: "1954 Marimón",
  },
  "1955:Manny Ayulo": {
    lat: 39.7898,
    lng: -86.2384,
    spotKo: "인디 500 턴 1 콘크리트 벽",
    spotEn: "Indy 500 Turn 1 Wall",
    shortLabelKo: "1955 아율로",
    shortLabelEn: "1955 Ayulo",
  },
  "1955:Alberto Ascari": {
    lat: 45.6216,
    lng: 9.2857,
    spotKo: "바리안테 아스카리 (구 비알로네)",
    spotEn: "Variante Ascari (Old Vialone)",
    shortLabelKo: "1955 아스카리",
    shortLabelEn: "1955 Ascari",
  },
  "1955:Bill Vukovich": {
    lat: 39.7962,
    lng: -86.2389,
    spotKo: "인디 500 백스트레치 (Backstretch)",
    spotEn: "Indy 500 Backstretch",
    shortLabelKo: "1955 부코비치",
    shortLabelEn: "1955 Vukovich",
  },
  "1957:Eugenio Castellotti": {
    lat: 44.6326,
    lng: 10.8914,
    spotKo: "모데나 오토드롬 시케인 진입부",
    spotEn: "Modena Autodrome Chicane",
    shortLabelKo: "1957 카스텔로티",
    shortLabelEn: "1957 Castellotti",
  },
  "1957:Keith Andrews": {
    lat: 39.8002,
    lng: -86.2315,
    spotKo: "인디 500 턴 4 출구 (Turn 4)",
    spotEn: "Indy 500 Turn 4 Exit",
    shortLabelKo: "1957 앤드류스",
    shortLabelEn: "1957 Andrews",
  },
  "1958:Pat O'Connor": {
    lat: 39.8008,
    lng: -86.2386,
    spotKo: "인디 500 턴 3 (1랩 15중 추돌)",
    spotEn: "Indy 500 Turn 3 (Lap-1 Pileup)",
    shortLabelKo: "1958 오코너",
    shortLabelEn: "1958 O'Connor",
  },
  "1958:Luigi Musso": {
    lat: 49.2571,
    lng: 3.9372,
    spotKo: "칼베르 고속 커브 (Calvaire)",
    spotEn: "Courbe du Calvaire",
    shortLabelKo: "1958 무소",
    shortLabelEn: "1958 Musso",
  },
  "1958:Peter Collins": {
    lat: 50.3608,
    lng: 7.0018,
    spotKo: "플란츠가르텐 구간 (Pflanzgarten)",
    spotEn: "Pflanzgarten",
    shortLabelKo: "1958 콜린스",
    shortLabelEn: "1958 Collins",
  },
  "1958:Stuart Lewis-Evans": {
    lat: 33.5772,
    lng: -7.6845,
    spotKo: "아인-디아브 해안 고속 구간",
    spotEn: "Ain-Diab Coastal Section",
    shortLabelKo: "1958 루이스-에반스",
    shortLabelEn: "1958 Lewis-Evans",
  },
  "1959:Jerry Unser Jr.": {
    lat: 39.8004,
    lng: -86.2312,
    spotKo: "인디 500 턴 4 (Turn 4)",
    spotEn: "Indy 500 Turn 4",
    shortLabelKo: "1959 언저",
    shortLabelEn: "1959 Unser",
  },
  "1959:Bob Cortner": {
    lat: 39.8007,
    lng: -86.2382,
    spotKo: "인디 500 턴 3 (Turn 3)",
    spotEn: "Indy 500 Turn 3",
    shortLabelKo: "1959 코트너",
    shortLabelEn: "1959 Cortner",
  },
  "1959:Ivor Bueb": {
    lat: 45.7472,
    lng: 3.0389,
    spotKo: "샤라드 그라베니에르 커브",
    spotEn: "Charade Gravenoire Curve",
    shortLabelKo: "1959 뷰브",
    shortLabelEn: "1959 Bueb",
  },
  "1960:Harry Schell": {
    lat: 52.0762,
    lng: -1.0204,
    spotKo: "실버스톤 애비 커브 (Abbey)",
    spotEn: "Silverstone Abbey Curve",
    shortLabelKo: "1960 셸",
    shortLabelEn: "1960 Schell",
  },
  "1960:Chris Bristow": {
    lat: 50.4316,
    lng: 5.9775,
    spotKo: "구 스파 버네빌 커브 (Burnenville)",
    spotEn: "Old Spa Burnenville",
    shortLabelKo: "1960 브리스토",
    shortLabelEn: "1960 Bristow",
  },
  "1960:Alan Stacey": {
    lat: 50.4342,
    lng: 5.9752,
    spotKo: "구 스파 버네빌~마스타 구간",
    spotEn: "Old Spa Burnenville–Masta",
    shortLabelKo: "1960 스테이시",
    shortLabelEn: "1960 Stacey",
  },
  "1961:Shane Summers": {
    lat: 51.3563,
    lng: 0.2602,
    spotKo: "패독 힐 벤드 터널 입구",
    spotEn: "Paddock Hill Bend Tunnel",
    shortLabelKo: "1961 서머스",
    shortLabelEn: "1961 Summers",
  },
  "1961:Giulio Cabianca": {
    lat: 44.6335,
    lng: 10.8925,
    spotKo: "모데나 오토드롬 외곽 도로 진입",
    spotEn: "Modena Autodrome Perimeter Gate",
    shortLabelKo: "1961 카비안카",
    shortLabelEn: "1961 Cabianca",
  },
  "1961:Wolfgang von Trips": {
    lat: 45.6128,
    lng: 9.2837,
    spotKo: "파라볼리카 진입부 제방",
    spotEn: "Parabolica Approach Embankment",
    shortLabelKo: "1961 폰 트립스",
    shortLabelEn: "1961 von Trips",
  },
  "1962:Ricardo Rodríguez": {
    lat: 19.4053,
    lng: -99.0952,
    spotKo: "페랄타다 고속 뱅크 커브 (Peraltada)",
    spotEn: "Peraltada Banked Corner",
    shortLabelKo: "1962 로드리게스",
    shortLabelEn: "1962 Rodríguez",
  },
  "1962:Gary Hocking": {
    lat: -29.8117,
    lng: 30.8225,
    spotKo: "웨스트미드 고속 우코너",
    spotEn: "Westmead Fast Right-Hander",
    shortLabelKo: "1962 호킹",
    shortLabelEn: "1962 Hocking",
  },
  "1964:Carel Godin de Beaufort": {
    lat: 50.3704,
    lng: 6.9756,
    spotKo: "베르크베르크 코너 (Bergwerk)",
    spotEn: "Bergwerk Corner",
    shortLabelKo: "1964 보포르트",
    shortLabelEn: "1964 de Beaufort",
  },
  "1966:John Taylor": {
    lat: 50.3545,
    lng: 6.9378,
    spotKo: "크비델바허 회에 (Quiddelbacher Höhe)",
    spotEn: "Quiddelbacher Höhe",
    shortLabelKo: "1966 테일러",
    shortLabelEn: "1966 Taylor",
  },
  "1967:Lorenzo Bandini": {
    lat: 43.7368,
    lng: 7.4222,
    spotKo: "항구 시케인 (Harbour Chicane)",
    spotEn: "Harbour Chicane",
    shortLabelKo: "1967 반디니",
    shortLabelEn: "1967 Bandini",
  },
  "1967:Bob Anderson": {
    lat: 52.0735,
    lng: -1.0095,
    spotKo: "실버스톤 마고츠~베케츠 구간",
    spotEn: "Silverstone Maggotts–Becketts",
    shortLabelKo: "1967 앤더슨",
    shortLabelEn: "1967 Anderson",
  },
  "1968:Mike Spence": {
    lat: 39.7894,
    lng: -86.2386,
    spotKo: "인디 500 턴 1 테스트 (Turn 1)",
    spotEn: "Indy 500 Turn 1 Test",
    shortLabelKo: "1968 스펜스",
    shortLabelEn: "1968 Spence",
  },
  "1968:Jo Schlesser": {
    lat: 49.3324,
    lng: 1.0031,
    spotKo: "시스 프레르 내리막 (Six Frères)",
    spotEn: "Six Frères Descent",
    shortLabelKo: "1968 슐레서",
    shortLabelEn: "1968 Schlesser",
  },
  "1969:Gerhard Mitter": {
    lat: 50.3583,
    lng: 6.9355,
    spotKo: "슈베덴크로이츠 (Schwedenkreuz)",
    spotEn: "Schwedenkreuz",
    shortLabelKo: "1969 미터",
    shortLabelEn: "1969 Mitter",
  },
  "1970:Bruce McLaren": {
    lat: 50.8559,
    lng: -0.7518,
    spotKo: "라반트 스트레이트 (Lavant Straight)",
    spotEn: "Lavant Straight",
    shortLabelKo: "1970 맥라렌",
    shortLabelEn: "1970 McLaren",
  },
  "1970:Piers Courage": {
    lat: 52.3883,
    lng: 4.553,
    spotKo: "터널 오스트 (Tunnel Oost)",
    spotEn: "Tunnel Oost",
    shortLabelKo: "1970 커리지",
    shortLabelEn: "1970 Courage",
  },
  "1970:Jochen Rindt": {
    lat: 45.6121,
    lng: 9.2832,
    spotKo: "파라볼리카 진입 브레이킹 구간",
    spotEn: "Parabolica Entry",
    shortLabelKo: "1970 린트",
    shortLabelEn: "1970 Rindt",
  },
  "1971:Jo Siffert": {
    lat: 51.3596,
    lng: 0.268,
    spotKo: "호손 벤드 (Hawthorn Bend)",
    spotEn: "Hawthorn Bend",
    shortLabelKo: "1971 시페르트",
    shortLabelEn: "1971 Siffert",
  },
  "1973:Roger Williamson": {
    lat: 52.3879,
    lng: 4.5529,
    spotKo: "혼덴블라크 · 터널 오스트",
    spotEn: "Hondenvlak / Tunnel Oost",
    shortLabelKo: "1973 윌리엄슨",
    shortLabelEn: "1973 Williamson",
  },
  "1973:François Cevert": {
    lat: 42.3372,
    lng: -76.9235,
    spotKo: "더 에스 고속 오르막 (The Esses)",
    spotEn: "The Esses",
    shortLabelKo: "1973 세베르",
    shortLabelEn: "1973 Cevert",
  },
  "1974:Peter Revson": {
    lat: -25.996,
    lng: 28.0672,
    spotKo: "바비큐 벤드 (Barbecue Bend)",
    spotEn: "Barbecue Bend",
    shortLabelKo: "1974 레브슨",
    shortLabelEn: "1974 Revson",
  },
  "1974:Helmuth Koinigg": {
    lat: 42.3274,
    lng: -76.9219,
    spotKo: "7코너 부트 구간 (Turn 7)",
    spotEn: "Turn 7 (The Toe)",
    shortLabelKo: "1974 코이니히",
    shortLabelEn: "1974 Koinigg",
  },
  "1975:Mark Donohue": {
    lat: 47.2217,
    lng: 14.7586,
    spotKo: "푀스트-휘겔 고속 1코너 (Vöst-Hügel)",
    spotEn: "Vöst-Hügel (Old Turn 1)",
    shortLabelKo: "1975 도노휴",
    shortLabelEn: "1975 Donohue",
  },
  "1977:Tom Pryce": {
    lat: -25.9988,
    lng: 28.0714,
    spotKo: "메인 스트레이트 언덕 정상",
    spotEn: "Main Straight Crest",
    shortLabelKo: "1977 프라이스",
    shortLabelEn: "1977 Pryce",
  },
  "1977:Brian McGuire": {
    lat: 51.3566,
    lng: 0.2611,
    spotKo: "스태프 포스트 · 패독 힐 인근",
    spotEn: "Near Paddock Hill / Marshal Post",
    shortLabelKo: "1977 맥과이어",
    shortLabelEn: "1977 McGuire",
  },
  "1978:Ronnie Peterson": {
    lat: 45.6238,
    lng: 9.2818,
    spotKo: "메인 스트레이트 1코너 진입부",
    spotEn: "Start Straight / T1 Approach",
    shortLabelKo: "1978 페테르손",
    shortLabelEn: "1978 Peterson",
  },
  "1980:Patrick Depailler": {
    lat: 49.3422,
    lng: 8.5902,
    spotKo: "오스트쿠르베 고속 커브 (Ostkurve)",
    spotEn: "Ostkurve (East Curve)",
    shortLabelKo: "1980 드파예",
    shortLabelEn: "1980 Depailler",
  },
  "1982:Gilles Villeneuve": {
    lat: 50.9888,
    lng: 5.2603,
    spotKo: "테를라멘보흐트 (Terlamenbocht)",
    spotEn: "Terlamenbocht",
    shortLabelKo: "1982 빌뇌브",
    shortLabelEn: "1982 Villeneuve",
  },
  "1982:Riccardo Paletti": {
    lat: 45.5018,
    lng: -73.5233,
    spotKo: "스타트 그리드 메인 스트레이트",
    spotEn: "Starting Grid",
    shortLabelKo: "1982 팔레티",
    shortLabelEn: "1982 Paletti",
  },
  "1986:Elio de Angelis": {
    lat: 43.2528,
    lng: 5.7924,
    spotKo: "베르리 고속 S커브 (Verrerie Esses)",
    spotEn: "Verrerie Esses",
    shortLabelKo: "1986 데 안젤리스",
    shortLabelEn: "1986 de Angelis",
  },
  "1994:Roland Ratzenberger": {
    lat: 44.3394,
    lng: 11.7044,
    spotKo: "빌뇌브 커브 (Villeneuve Curva)",
    spotEn: "Villeneuve Corner",
    shortLabelKo: "1994 라첸베르거",
    shortLabelEn: "1994 Ratzenberger",
  },
  "1994:Ayrton Senna": {
    lat: 44.3435,
    lng: 11.7079,
    spotKo: "탐부렐로 코너 콘크리트 벽 (Tamburello)",
    spotEn: "Tamburello Concrete Wall",
    shortLabelKo: "1994 세나",
    shortLabelEn: "1994 Senna",
  },
  "2013:María de Villota": {
    lat: 52.0908,
    lng: 0.1319,
    spotKo: "덕스포드 활주로 직선 테스트 구역",
    spotEn: "Duxford Straight-Line Test Area",
    shortLabelKo: "2012 비요타",
    shortLabelEn: "2012 de Villota",
  },
  "2015:Jules Bianchi": {
    lat: 34.8445,
    lng: 136.534,
    spotKo: "7코너 던롭 커브 런오프 (Dunlop Curve)",
    spotEn: "Turn 7 Dunlop Curve",
    shortLabelKo: "2014 비앙키",
    shortLabelEn: "2014 Bianchi",
  },
};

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
      const exact = INCIDENT_SPOT_MAP[`${inc.id}:${venue.id}`];
      events.push({
        id: `inc:${inc.id}:${venue.id}`,
        source: "incident",
        year: inc.year,
        decade: inc.decade,
        date: inc.date,
        venueId: venue.id,
        spotLat: exact?.lat ?? venue.lat,
        spotLng: exact?.lng ?? venue.lng,
        spotNameKo: exact?.spotKo ?? venue.nameKo,
        spotNameEn: exact?.spotEn ?? venue.nameEn,
        shortLabelKo: exact?.shortLabelKo ?? `${inc.year} 사고`,
        shortLabelEn: exact?.shortLabelEn ?? `${inc.year} Incident`,
        isExactCorner: Boolean(exact),
        videoQuery: `Formula 1 ${inc.year} ${venue.nameEn.split("(")[0].trim()} ${exact?.shortLabelEn.replace(/^\d{2,4}(?:\/\d{2,4})?\s*/, "") ?? inc.titleEn} crash`,
        videoDocQuery: `Formula 1 ${inc.year} ${exact?.shortLabelEn.replace(/^\d{2,4}(?:\/\d{2,4})?\s*/, "") ?? inc.titleEn} safety documentary`,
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
    const exact = MEMORIAL_SPOT_MAP[`${year}:${driver}`];
    const lastName = driver.split(" ").slice(-1)[0] || driver;
    events.push({
      id: `mem:${date}:${driver}:${venue.id}`,
      source: "memorial",
      year,
      decade: yearToDecade(year),
      date,
      venueId: venue.id,
      spotLat: exact?.lat ?? venue.lat,
      spotLng: exact?.lng ?? venue.lng,
      spotNameKo: exact?.spotKo ?? venue.nameKo,
      spotNameEn: exact?.spotEn ?? venue.nameEn,
      shortLabelKo: exact?.shortLabelKo ?? `${year} ${lastName}`,
      shortLabelEn: exact?.shortLabelEn ?? `${year} ${lastName}`,
      isExactCorner: Boolean(exact),
      videoQuery: `Formula 1 ${year} ${driver} ${venue.nameEn.split("(")[0].trim()}`,
      videoDocQuery: `Formula 1 ${driver} ${year} tribute documentary safety`,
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
    let baseLat = rec.lat;
    let baseLng = rec.lng;
    let spotKo = rec.circuitName;
    let spotEn = rec.circuitName;

    if (known) {
      venueId = known.id;
      baseLat = known.lat;
      baseLng = known.lng;
      spotKo = `${known.nameKo} (R${rec.round} · Lap ${rec.lap})`;
      spotEn = `${known.nameEn} (R${rec.round} · Lap ${rec.lap})`;
    } else {
      venueId = `dyn:${rec.circuitId || normalizeCircuitKey(rec.circuitName).replace(/\s+/g, "-")}`;
      spotKo = `${rec.circuitName} (R${rec.round} · Lap ${rec.lap})`;
      spotEn = `${rec.circuitName} (R${rec.round} · Lap ${rec.lap})`;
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

    const lastName = rec.driverName.split(" ").slice(-1)[0] || rec.driverName;

    events.push({
      id: `dnf:${rec.id}`,
      source: "season_dnf",
      year: rec.season,
      decade: yearToDecade(rec.season),
      date: rec.date,
      venueId,
      spotLat: baseLat,
      spotLng: baseLng,
      spotNameKo: spotKo,
      spotNameEn: spotEn,
      shortLabelKo: `L${rec.lap} ${lastName}`,
      shortLabelEn: `L${rec.lap} ${lastName}`,
      isExactCorner: false,
      videoQuery: `Formula 1 ${rec.season} ${rec.raceName} ${rec.driverName} crash`,
      videoDocQuery: `Formula 1 ${rec.season} ${rec.raceName} highlights`,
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

/**
 * Fans out coincident pins (events at the exact same corner) by ~45 metres in a small ring
 * so every individual accident marker stays clearly visible and clickable when zoomed in.
 */
export function spreadCoincidentAccidentSpots(
  events: readonly AccidentMapEvent[]
): Array<AccidentMapEvent & { displayLat: number; displayLng: number }> {
  const buckets = new Map<string, number[]>();
  events.forEach((ev, idx) => {
    const key = `${ev.spotLat.toFixed(4)}:${ev.spotLng.toFixed(4)}`;
    const list = buckets.get(key);
    if (list) list.push(idx);
    else buckets.set(key, [idx]);
  });

  return events.map((ev, idx) => {
    const key = `${ev.spotLat.toFixed(4)}:${ev.spotLng.toFixed(4)}`;
    const indices = buckets.get(key) ?? [idx];
    if (indices.length <= 1) {
      return { ...ev, displayLat: ev.spotLat, displayLng: ev.spotLng };
    }
    const slot = indices.indexOf(idx);
    const angle = (2 * Math.PI * slot) / indices.length - Math.PI / 2;
    // ~55m offset in latitude/longitude so pins never stack invisibly on top of each other
    const radiusDegLat = 0.00048;
    const cosLat = Math.max(0.25, Math.cos((ev.spotLat * Math.PI) / 180));
    const radiusDegLng = radiusDegLat / cosLat;
    return {
      ...ev,
      displayLat: ev.spotLat + Math.sin(angle) * radiusDegLat,
      displayLng: ev.spotLng + Math.cos(angle) * radiusDegLng,
    };
  });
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
