export type RadioGenreFilter =
  | "featured"
  | "kr"
  | "pop"
  | "kpop"
  | "lofi"
  | "jazz"
  | "rock"
  | "electronic"
  | "news"
  | "classical";

export interface LiveRadioStation {
  id: string;
  name: string;
  streamUrl: string;
  fallbackUrls?: string[];
  homepage: string | null;
  favicon: string | null;
  country: string;
  countryCode: string;
  tags: string[];
  codec: string;
  bitrate: number;
  votes: number;
}

export interface RadioCountryOption {
  code: string;
  labelEn: string;
  labelKo: string;
}

export interface RadioCountryEntry {
  code: string;
  stationCount: number;
}

export const WORLD_RADIO_COUNTRIES: RadioCountryOption[] = [
  { code: "ALL", labelEn: "Worldwide (All)", labelKo: "전 세계 (전체)" },
  { code: "KR", labelEn: "South Korea", labelKo: "대한민국" },
  { code: "US", labelEn: "United States", labelKo: "미국" },
  { code: "GB", labelEn: "United Kingdom", labelKo: "영국" },
  { code: "JP", labelEn: "Japan", labelKo: "일본" },
  { code: "FR", labelEn: "France", labelKo: "프랑스" },
  { code: "DE", labelEn: "Germany", labelKo: "독일" },
  { code: "IT", labelEn: "Italy", labelKo: "이탈리아" },
  { code: "ES", labelEn: "Spain", labelKo: "스페인" },
  { code: "BR", labelEn: "Brazil", labelKo: "브라질" },
  { code: "AU", labelEn: "Australia", labelKo: "호주" },
  { code: "CA", labelEn: "Canada", labelKo: "캐나다" },
];

export function formatRadioCountryName(
  code: string,
  locale: "en" | "ko",
  stationCount?: number
): string {
  if (code === "ALL") {
    return locale === "ko" ? "전 세계 (전체)" : "Worldwide (All)";
  }

  let displayName = code;
  try {
    if (typeof Intl !== "undefined" && "DisplayNames" in Intl) {
      const dn = new Intl.DisplayNames([locale === "ko" ? "ko-KR" : "en-US"], {
        type: "region",
      });
      displayName = dn.of(code) || code;
    }
  } catch {
    const preset = WORLD_RADIO_COUNTRIES.find((c) => c.code === code);
    if (preset) {
      displayName = locale === "ko" ? preset.labelKo : preset.labelEn;
    }
  }

  if (stationCount && stationCount > 0) {
    return `${displayName} (${stationCount.toLocaleString()})`;
  }
  return displayName;
}

export function buildStationStreamCandidates(station: LiveRadioStation): string[] {
  const allUrls = [station.streamUrl, ...(station.fallbackUrls ?? [])]
    .map((u) => u.trim())
    .filter((u) => u.startsWith("https://") || u.startsWith("http://"));

  const uniqueUrls = Array.from(new Set(allUrls));
  const httpsDirect = uniqueUrls.filter((u) => u.startsWith("https://"));
  const httpProxied = uniqueUrls
    .filter((u) => u.startsWith("http://"))
    .map((url) => `/api/radio/stream?url=${encodeURIComponent(url)}`);

  // If all direct HTTPS URLs fail in the browser (e.g. ad-blocker, TLS/Referer restriction),
  // fall back to our same-origin audio stream proxy for the top 2 mirrors.
  const httpsProxied = httpsDirect
    .slice(0, 2)
    .map((url) => `/api/radio/stream?url=${encodeURIComponent(url)}`);

  return [...httpsDirect, ...httpProxied, ...httpsProxied];
}

export interface LiveRadioPayload {
  genre: RadioGenreFilter;
  query: string;
  stations: LiveRadioStation[];
  source: "radio-browser" | "curated";
  fetchedAt: string;
  error?: string;
}

export const CURATED_LIVE_STATIONS: LiveRadioStation[] = [
  {
    id: "curated-somafm-groovesalad",
    name: "SomaFM · Groove Salad",
    streamUrl: "https://ice2.somafm.com/groovesalad-128-mp3",
    fallbackUrls: [
      "https://ice4.somafm.com/groovesalad-128-mp3",
      "https://ice6.somafm.com/groovesalad-128-mp3",
      "https://ice1.somafm.com/groovesalad-128-mp3",
      "https://ice2.somafm.com/groovesalad-128-aac",
    ],
    homepage: "https://somafm.com/groovesalad/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["ambient", "chill", "downtempo"],
    codec: "MP3",
    bitrate: 128,
    votes: 9900,
  },
  {
    id: "curated-somafm-defcon",
    name: "SomaFM · DEF CON Radio",
    streamUrl: "https://ice2.somafm.com/defcon-128-mp3",
    fallbackUrls: [
      "https://ice4.somafm.com/defcon-128-mp3",
      "https://ice6.somafm.com/defcon-128-mp3",
      "https://ice1.somafm.com/defcon-128-mp3",
    ],
    homepage: "https://somafm.com/defcon/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["electronic", "coding", "focus"],
    codec: "MP3",
    bitrate: 128,
    votes: 8400,
  },
  {
    id: "curated-somafm-lush",
    name: "SomaFM · Lush",
    streamUrl: "https://ice2.somafm.com/lush-128-mp3",
    fallbackUrls: [
      "https://ice4.somafm.com/lush-128-mp3",
      "https://ice6.somafm.com/lush-128-mp3",
      "https://ice1.somafm.com/lush-128-mp3",
    ],
    homepage: "https://somafm.com/lush/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["chill", "electronic", "vocal"],
    codec: "MP3",
    bitrate: 128,
    votes: 7800,
  },
  {
    id: "curated-somafm-sonicuniverse",
    name: "SomaFM · Sonic Universe",
    streamUrl: "https://ice2.somafm.com/sonicuniverse-128-mp3",
    fallbackUrls: [
      "https://ice4.somafm.com/sonicuniverse-128-mp3",
      "https://ice6.somafm.com/sonicuniverse-128-mp3",
      "https://ice1.somafm.com/sonicuniverse-128-mp3",
    ],
    homepage: "https://somafm.com/sonicuniverse/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["jazz", "nu-jazz", "soul"],
    codec: "MP3",
    bitrate: 128,
    votes: 6900,
  },
  {
    id: "curated-nightride-fm",
    name: "Nightride FM · Synthwave",
    streamUrl: "https://stream.nightride.fm/nightride.mp3",
    fallbackUrls: ["https://stream.nightride.fm/nightride.m4a"],
    homepage: "https://nightride.fm/",
    favicon: null,
    country: "Global",
    countryCode: "INT",
    tags: ["synthwave", "driving", "electronic"],
    codec: "MP3",
    bitrate: 192,
    votes: 9200,
  },
  {
    id: "curated-radioparadise-main",
    name: "Radio Paradise · Main Mix",
    streamUrl: "https://stream.radioparadise.com/mp3-128",
    fallbackUrls: [
      "https://stream.radioparadise.com/aac-128",
      "https://stream.radioparadise.com/aac-320",
    ],
    homepage: "https://radioparadise.com/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["rock", "pop", "eclectic"],
    codec: "MP3",
    bitrate: 128,
    votes: 9500,
  },
  {
    id: "curated-fip-radio",
    name: "Radio France · FIP",
    streamUrl: "https://icecast.radiofrance.fr/fip-midfi.mp3",
    fallbackUrls: ["https://icecast.radiofrance.fr/fip-hifi.aac"],
    homepage: "https://www.radiofrance.fr/fip",
    favicon: null,
    country: "France",
    countryCode: "FR",
    tags: ["eclectic", "jazz", "world"],
    codec: "MP3",
    bitrate: 128,
    votes: 8800,
  },
  {
    id: "curated-somafm-indiepop",
    name: "SomaFM · Indie Pop Rocks!",
    streamUrl: "https://ice2.somafm.com/indiepop-128-mp3",
    fallbackUrls: [
      "https://ice4.somafm.com/indiepop-128-mp3",
      "https://ice6.somafm.com/indiepop-128-mp3",
      "https://ice1.somafm.com/indiepop-128-mp3",
    ],
    homepage: "https://somafm.com/indiepop/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["indie", "pop", "rock"],
    codec: "MP3",
    bitrate: 128,
    votes: 7300,
  },
];
