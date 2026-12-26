import { NextResponse, type NextRequest } from "next/server";
import { enforceRateLimit } from "@/lib/security/guards";

interface EntityImageSource {
  wikiTitle?: string;
  domain?: string;
}

/**
 * Hardcoded allowlist of F1 team investors & owners (prevents arbitrary SSRF).
 * Resolves live official Wikipedia REST thumbnails for people/companies, falling back to high-res domain icons.
 */
const ENTITY_SOURCES: Record<string, EntityImageSource> = {
  mumtalakat: {
    wikiTitle: "Bahrain_Mumtalakat_Holding_Company",
    domain: "mumtalakat.bh",
  },
  cyvn: { domain: "cyvnholdings.com" },
  "msp-sports": { domain: "mspsportscapital.com" },
  exor: { wikiTitle: "Exor_(company)", domain: "exor.com" },
  "piero-ferrari": { wikiTitle: "Piero_Ferrari", domain: "ferrari.com" },
  "ferrari-nv": { wikiTitle: "Ferrari", domain: "ferrari.com" },
  "red-bull-gmbh": { wikiTitle: "Red_Bull_GmbH", domain: "redbull.com" },
  ford: { wikiTitle: "Ford_Motor_Company", domain: "ford.com" },
  "mercedes-benz": {
    wikiTitle: "Mercedes-Benz_Group",
    domain: "group.mercedes-benz.com",
  },
  ineos: { wikiTitle: "Ineos", domain: "ineos.com" },
  "toto-wolff": { wikiTitle: "Toto_Wolff", domain: "mercedesamgf1.com" },
  "lawrence-stroll": {
    wikiTitle: "Lawrence_Stroll",
    domain: "astonmartinf1.com",
  },
  arctos: { domain: "arctospartners.com" },
  "hps-accel": { domain: "accel.com" },
  dorilton: { wikiTitle: "Dorilton_Capital", domain: "doriltoncapital.com" },
  "renault-group": { wikiTitle: "Renault", domain: "renaultgroup.com" },
  "otro-redbird": { wikiTitle: "Ryan_Reynolds", domain: "redbirdcap.com" },
  "gene-haas": { wikiTitle: "Gene_Haas", domain: "haascnc.com" },
  "toyota-tgr": {
    wikiTitle: "Toyota_Gazoo_Racing",
    domain: "toyotagazooracing.com",
  },
  "audi-ag": { wikiTitle: "Audi", domain: "audi.com" },
  qia: { wikiTitle: "Qatar_Investment_Authority", domain: "qia.qa" },
  "mark-walter": {
    wikiTitle: "Mark_Walter_(businessman)",
    domain: "twgglobal.com",
  },
  "general-motors": { wikiTitle: "General_Motors", domain: "gm.com" },
};

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface ResolvedImageCache {
  url: string | null;
  expiresAt: number;
}

declare global {
  var __f1EntityImageCache: Map<string, ResolvedImageCache> | undefined;
}

function getCache(): Map<string, ResolvedImageCache> {
  if (!globalThis.__f1EntityImageCache) {
    globalThis.__f1EntityImageCache = new Map();
  }
  return globalThis.__f1EntityImageCache;
}

async function resolveWikipediaThumb(title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      {
        headers: {
          "User-Agent":
            "F1CommunityBot/1.0 (+https://f1community-minseok-chois-projects.vercel.app)",
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    const candidate = data.thumbnail?.source ?? data.originalimage?.source;
    if (!candidate) return null;
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const limited = enforceRateLimit(request, "f1-entity-image", 120, 60_000);
  if (limited) return limited;

  const id = request.nextUrl.searchParams.get("id")?.trim().toLowerCase() ?? "";
  const entry = ENTITY_SOURCES[id];
  if (!entry) {
    return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  }

  const cache = getCache();
  const now = Date.now();
  const cached = cache.get(id);
  let targetUrl: string | null = null;

  if (cached && cached.expiresAt > now) {
    targetUrl = cached.url;
  } else {
    if (entry.wikiTitle) {
      targetUrl = await resolveWikipediaThumb(entry.wikiTitle);
    }
    if (!targetUrl && entry.domain) {
      targetUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(entry.domain)}&sz=128`;
    }
    cache.set(id, { url: targetUrl, expiresAt: now + CACHE_TTL_MS });
  }

  if (!targetUrl) {
    return NextResponse.json({ error: "No image available" }, { status: 404 });
  }

  return NextResponse.redirect(targetUrl, {
    status: 302,
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
