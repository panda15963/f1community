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
  homepage: string | null;
  favicon: string | null;
  country: string;
  countryCode: string;
  tags: string[];
  codec: string;
  bitrate: number;
  votes: number;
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
    streamUrl: "https://ice1.somafm.com/groovesalad-128-mp3",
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
    streamUrl: "https://ice1.somafm.com/defcon-128-mp3",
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
    streamUrl: "https://ice1.somafm.com/lush-128-mp3",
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
    streamUrl: "https://ice1.somafm.com/sonicuniverse-128-mp3",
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
    streamUrl: "https://stream.radioparadise.com/aac-128",
    homepage: "https://radioparadise.com/",
    favicon: null,
    country: "United States",
    countryCode: "US",
    tags: ["rock", "pop", "eclectic"],
    codec: "AAC",
    bitrate: 128,
    votes: 9500,
  },
  {
    id: "curated-fip-radio",
    name: "Radio France · FIP",
    streamUrl: "https://icecast.radiofrance.fr/fip-midfi.mp3",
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
    streamUrl: "https://ice1.somafm.com/indiepop-128-mp3",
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
