import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { enforceRateLimit } from "@/lib/security/guards";

export type F1NewsTopic = "fia" | "f1" | "team" | "driver" | "sponsor";

export interface F1NewsItem {
  id: string;
  title: string;
  summary: string;
  originalTitle?: string;
  originalSummary?: string;
  link: string;
  sourceId: string;
  sourceName: string;
  sourceAccent: string;
  publishedAt: string;
  imageUrl?: string;
  topics: F1NewsTopic[];
  tags: string[];
}

export interface F1NewsFeedResponse {
  items: F1NewsItem[];
  fetchedAt: string;
  activeSources: string[];
  degraded: boolean;
  translated?: boolean;
}

interface NewsSourceConfig {
  id: string;
  name: string;
  url: string;
  accent: string;
  fiaFilter?: boolean;
}

/**
 * Curated allowlist of public official FIA & Formula 1 specialist RSS feeds.
 * Hardcoded on the server (no user-controlled URLs) to prevent SSRF.
 */
const NEWS_SOURCES: readonly NewsSourceConfig[] = [
  {
    id: "fia",
    name: "FIA Official",
    url: "https://www.fia.com/rss/news",
    accent: "#1D4ED8",
    fiaFilter: true,
  },
  {
    id: "motorsport",
    name: "Motorsport.com",
    url: "https://www.motorsport.com/rss/f1/news/",
    accent: "#E10600",
  },
  {
    id: "autosport",
    name: "Autosport",
    url: "https://www.autosport.com/rss/f1/news/",
    accent: "#F59E0B",
  },
  {
    id: "racefans",
    name: "RaceFans",
    url: "https://www.racefans.net/feed/",
    accent: "#06B6D4",
  },
  {
    id: "the-race",
    name: "The Race",
    url: "https://www.the-race.com/category/formula-1/feed/",
    accent: "#10B981",
  },
];

const NEWS_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_NEWS_ITEMS = 36;

interface NewsCacheEntry {
  payload: F1NewsFeedResponse;
  expiresAt: number;
}

declare global {
  var __f1NewsCacheV2: NewsCacheEntry | undefined;
  var __f1NewsCacheKoV2: NewsCacheEntry | undefined;
}

const FIA_PATTERNS = [
  /\bfia\b/i,
  /\bstewards?\b/i,
  /\bregulations?\b/i,
  /\bpenalt(?:y|ies)\b/i,
  /\bcost cap\b/i,
  /\btechnical directive\b/i,
  /\bscrutineering\b/i,
  /\bsuper\s?licen[cs]e\b/i,
  /\bben sulayem\b/i,
  /\brace control\b/i,
  /\bconcorde\b/i,
  /\bworld motor sport council\b/i,
];

const FIA_F1_RELEVANCE = [
  /\bformula\s*1\b/i,
  /\bf1\b/i,
  /\bgrand prix\b/i,
  /\bpower unit\b/i,
  /\bcost cap\b/i,
  /\bworld motor sport council\b/i,
  /\bsuper\s?licen[cs]e\b/i,
  /\bconcorde\b/i,
];

const TEAM_MATCHERS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bmclaren\b/i, "McLaren"],
  [/\bferrari\b/i, "Ferrari"],
  [/\bred bull\b/i, "Red Bull"],
  [/\bmercedes\b/i, "Mercedes"],
  [/\baston martin\b/i, "Aston Martin"],
  [/\bwilliams\b/i, "Williams"],
  [/\balpine\b/i, "Alpine"],
  [/\bracing bulls\b|\bvcarb\b|\brb f1\b/i, "Racing Bulls"],
  [/\bhaas\b/i, "Haas"],
  [/\baudi\b|\bsauber\b/i, "Audi"],
  [/\bcadillac\b|\bgeneral motors\b|\bandretti\b/i, "Cadillac"],
];

const DRIVER_MATCHERS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bverstappen\b/i, "Verstappen"],
  [/\bnorris\b/i, "Norris"],
  [/\bpiastri\b/i, "Piastri"],
  [/\bleclerc\b/i, "Leclerc"],
  [/\bhamilton\b/i, "Hamilton"],
  [/\brussell\b/i, "Russell"],
  [/\bantonelli\b/i, "Antonelli"],
  [/\balonso\b/i, "Alonso"],
  [/\bstroll\b/i, "Stroll"],
  [/\bsainz\b/i, "Sainz"],
  [/\balbon\b/i, "Albon"],
  [/\bgasly\b/i, "Gasly"],
  [/\bcolapinto\b/i, "Colapinto"],
  [/\btsunoda\b/i, "Tsunoda"],
  [/\blawson\b/i, "Lawson"],
  [/\bhadjar\b/i, "Hadjar"],
  [/\bocon\b/i, "Ocon"],
  [/\bbearman\b/i, "Bearman"],
  [/\bhulkenberg\b|\bhülkenberg\b/i, "Hulkenberg"],
  [/\bbortoleto\b/i, "Bortoleto"],
  [/\bbottas\b/i, "Bottas"],
  [/\bperez\b|\bpérez\b/i, "Perez"],
  [/\blindblad\b/i, "Lindblad"],
];

const SPONSOR_MATCHERS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\blvmh\b|\blouis vuitton\b|\btag heuer\b/i, "LVMH"],
  [/\baramco\b/i, "Aramco"],
  [/\boracle\b/i, "Oracle"],
  [/\bmastercard\b/i, "Mastercard"],
  [/\bpetronas\b/i, "Petronas"],
  [/\bpirelli\b/i, "Pirelli"],
  [/\bford\b/i, "Ford"],
  [/\bhonda\b/i, "Honda"],
  [/\bliberty media\b/i, "Liberty Media"],
  [/\bdhl\b|\baws\b|\bqatar airways\b|\blenovo\b|\bsalesforce\b|\bsantander\b|\bheineken\b|\brevolut\b|\batlassian\b|\bcrypto\.com\b/i, "Partner"],
  [/\bsponsor(?:ship|s|ed)?\b|\btitle partner\b|\bpartnership\b|\bcommercial deal\b|\binvestment\b|\binvestor\b|\bequity\b|\bvaluation\b|\blivery\b/i, "Sponsor"],
];

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    )
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&rdquo;|&ldquo;/g, '"')
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&hellip;/g, "…");
}

function stripHtml(input: string): string {
  return decodeXmlEntities(input)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i"
  );
  const m = block.match(re);
  return m ? m[1].trim() : "";
}

function extractLink(block: string): string {
  const textLink = stripHtml(extractTag(block, "link"));
  if (textLink.startsWith("http://") || textLink.startsWith("https://")) {
    return textLink;
  }
  const atomHref = block.match(
    /<link\b[^>]*\bhref=["'](https?:\/\/[^"']+)["'][^>]*\/?>/i
  );
  return atomHref ? decodeXmlEntities(atomHref[1]).trim() : "";
}

function extractImageUrl(block: string): string | undefined {
  const patterns = [
    /<media:content\b[^>]*\burl=["'](https:\/\/[^"']+)["']/i,
    /<media:thumbnail\b[^>]*\burl=["'](https:\/\/[^"']+)["']/i,
    /<enclosure\b[^>]*\burl=["'](https:\/\/[^"']+)["'][^>]*\btype=["']image\//i,
    /<enclosure\b[^>]*\btype=["']image\/[^"']*["'][^>]*\burl=["'](https:\/\/[^"']+)["']/i,
    /<img\b[^>]*\bsrc=["'](https:\/\/[^"']+)["']/i,
  ];
  for (const re of patterns) {
    const m = block.match(re);
    if (m?.[1]) {
      try {
        const parsed = new URL(decodeXmlEntities(m[1]));
        if (parsed.protocol === "https:") return parsed.toString();
      } catch {
        // Skip invalid URL
      }
    }
  }
  return undefined;
}

function safeHttpsLink(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function classifyArticle(
  source: NewsSourceConfig,
  title: string,
  summary: string
): { topics: F1NewsTopic[]; tags: string[] } {
  const text = `${title} ${summary}`;
  const topics = new Set<F1NewsTopic>();
  const tags: string[] = [];

  if (source.id === "fia" || FIA_PATTERNS.some((re) => re.test(text))) {
    topics.add("fia");
    tags.push("FIA");
  }

  for (const [re, label] of TEAM_MATCHERS) {
    if (re.test(text)) {
      topics.add("team");
      if (tags.length < 4 && !tags.includes(label)) tags.push(label);
    }
  }

  for (const [re, label] of DRIVER_MATCHERS) {
    if (re.test(text)) {
      topics.add("driver");
      if (tags.length < 4 && !tags.includes(label)) tags.push(label);
    }
  }

  for (const [re, label] of SPONSOR_MATCHERS) {
    if (re.test(text)) {
      topics.add("sponsor");
      if (tags.length < 4 && !tags.includes(label)) tags.push(label);
    }
  }

  // Always include F1 topic for general F1 news or when nothing more specific matched
  if (topics.size === 0 || /\bformula\s*1\b|\bf1\b|\bgrand prix\b/i.test(text)) {
    topics.add("f1");
  }
  if (tags.length === 0) {
    tags.push("F1");
  }

  return {
    topics: Array.from(topics),
    tags: tags.slice(0, 3),
  };
}

function parseRssXml(xml: string, source: NewsSourceConfig): F1NewsItem[] {
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi);
  const entryMatches = !itemMatches
    ? xml.match(/<entry\b[\s\S]*?<\/entry>/gi)
    : null;
  const blocks = itemMatches ?? entryMatches ?? [];

  const results: F1NewsItem[] = [];

  for (const block of blocks.slice(0, 18)) {
    const title = stripHtml(extractTag(block, "title"));
    const rawLink = extractLink(block);
    const link = safeHttpsLink(rawLink);
    if (!title || title.length < 6 || !link) continue;

    const rawDesc =
      extractTag(block, "description") ||
      extractTag(block, "summary") ||
      extractTag(block, "content:encoded");
    const cleanSummary = stripHtml(rawDesc).slice(0, 260);

    // Filter FIA general newsroom down to F1 / governance relevant stories
    if (source.fiaFilter) {
      const combined = `${title} ${cleanSummary}`;
      if (!FIA_F1_RELEVANCE.some((re) => re.test(combined))) {
        continue;
      }
    }

    const rawDate =
      extractTag(block, "pubDate") ||
      extractTag(block, "published") ||
      extractTag(block, "updated") ||
      extractTag(block, "dc:date");
    const parsedTime = rawDate ? Date.parse(stripHtml(rawDate)) : NaN;
    const publishedAt = Number.isFinite(parsedTime)
      ? new Date(parsedTime).toISOString()
      : new Date().toISOString();

    const imageUrl = extractImageUrl(block);
    const { topics, tags } = classifyArticle(source, title, cleanSummary);
    const linkHash = createHash("sha256")
      .update(`${source.id}:${link}`)
      .digest("base64url")
      .slice(0, 16);

    results.push({
      id: `${source.id}-${linkHash}`,
      title,
      summary: cleanSummary,
      link,
      sourceId: source.id,
      sourceName: source.name,
      sourceAccent: source.accent,
      publishedAt,
      imageUrl,
      topics,
      tags,
    });
  }

  return results;
}

async function fetchSourceFeed(
  source: NewsSourceConfig
): Promise<{ sourceName: string; items: F1NewsItem[] }> {
  const res = await fetch(source.url, {
    headers: {
      "User-Agent": "F1CommunityBot/1.0 (+https://f1community-minseok-chois-projects.vercel.app)",
      Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(6500),
  });
  if (!res.ok) {
    throw new Error(`${source.id} HTTP ${res.status}`);
  }
  const xml = await res.text();
  return {
    sourceName: source.name,
    items: parseRssXml(xml, source),
  };
}

const TRANSLATE_SEP = "\n<<<F1_SEG>>>\n";

async function translateBatchToKorean(texts: string[]): Promise<string[] | null> {
  if (texts.length === 0) return [];
  try {
    const joined = texts.join(TRANSLATE_SEP);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ko&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "F1CommunityBot/1.0 (+https://f1community-minseok-chois-projects.vercel.app)",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as unknown;
    if (!Array.isArray(raw) || !Array.isArray(raw[0])) return null;
    const full = (raw[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
    const split = full.split(/\s*<<<\s*F1_SEG\s*>>>\s*/i);
    if (split.length !== texts.length) return null;
    return split.map((s) => s.trim());
  } catch {
    return null;
  }
}

async function translateItemsToKorean(
  items: F1NewsItem[]
): Promise<{ items: F1NewsItem[]; translated: boolean }> {
  const CHUNK_SIZE = 6;
  const chunks: F1NewsItem[][] = [];
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    chunks.push(items.slice(i, i + CHUNK_SIZE));
  }

  let anyTranslated = false;
  const results = await Promise.all(
    chunks.map(async (chunk) => {
      const inputs: string[] = [];
      for (const item of chunk) {
        inputs.push(item.title);
        inputs.push(item.summary || item.title);
      }
      const translated = await translateBatchToKorean(inputs);
      if (!translated) return chunk;
      anyTranslated = true;
      return chunk.map((item, idx) => ({
        ...item,
        originalTitle: item.title,
        originalSummary: item.summary,
        title: translated[idx * 2] || item.title,
        summary: item.summary ? translated[idx * 2 + 1] || item.summary : "",
      }));
    })
  );

  return {
    items: results.flat(),
    translated: anyTranslated,
  };
}

export async function GET(request: NextRequest) {
  const limited = enforceRateLimit(request, "f1-news", 30, 60_000);
  if (limited) return limited;

  const forceRefresh = request.nextUrl.searchParams.get("refresh") === "1";
  const lang = request.nextUrl.searchParams.get("lang") === "ko" ? "ko" : "en";
  const now = Date.now();

  if (
    lang === "ko" &&
    !forceRefresh &&
    globalThis.__f1NewsCacheKoV2 &&
    globalThis.__f1NewsCacheKoV2.expiresAt > now
  ) {
    return NextResponse.json(globalThis.__f1NewsCacheKoV2.payload, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  }

  let basePayload: F1NewsFeedResponse | null =
    !forceRefresh &&
    globalThis.__f1NewsCacheV2 &&
    globalThis.__f1NewsCacheV2.expiresAt > now
      ? globalThis.__f1NewsCacheV2.payload
      : null;

  if (!basePayload) {
    const settled = await Promise.allSettled(
      NEWS_SOURCES.map((src) => fetchSourceFeed(src))
    );

    const activeSources: string[] = [];
    const allItems: F1NewsItem[] = [];

    for (const outcome of settled) {
      if (outcome.status === "fulfilled" && outcome.value.items.length > 0) {
        activeSources.push(outcome.value.sourceName);
        allItems.push(...outcome.value.items);
      }
    }

    // Deduplicate by normalized URL and normalized title prefix across feeds
    const seenLinks = new Set<string>();
    const seenTitles = new Set<string>();
    const deduped: F1NewsItem[] = [];

    allItems.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    for (const item of allItems) {
      const normLink = item.link
        .replace(/[?#].*$/, "")
        .replace(/\/$/, "")
        .toLowerCase();
      const normTitle = item.title
        .toLowerCase()
        .replace(/[^a-z0-9가-힣]+/g, "")
        .slice(0, 48);
      if (
        seenLinks.has(normLink) ||
        (normTitle.length > 16 && seenTitles.has(normTitle))
      ) {
        continue;
      }
      seenLinks.add(normLink);
      if (normTitle.length > 16) seenTitles.add(normTitle);
      deduped.push(item);
      if (deduped.length >= MAX_NEWS_ITEMS) break;
    }

    basePayload = {
      items: deduped,
      fetchedAt: new Date().toISOString(),
      activeSources,
      degraded: deduped.length === 0,
      translated: false,
    };

    if (deduped.length > 0) {
      globalThis.__f1NewsCacheV2 = {
        payload: basePayload,
        expiresAt: now + NEWS_TTL_MS,
      };
    }
  }

  if (lang === "ko" && basePayload.items.length > 0) {
    const { items: koItems, translated } = await translateItemsToKorean(
      basePayload.items
    );
    const koPayload: F1NewsFeedResponse = {
      ...basePayload,
      items: koItems,
      translated,
    };
    if (translated) {
      globalThis.__f1NewsCacheKoV2 = {
        payload: koPayload,
        expiresAt: now + NEWS_TTL_MS * 3,
      };
    }
    return NextResponse.json(koPayload, {
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  }

  return NextResponse.json(basePayload, {
    headers: {
      "Cache-Control": forceRefresh
        ? "no-store"
        : "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
