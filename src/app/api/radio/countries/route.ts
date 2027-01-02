import { NextResponse, type NextRequest } from "next/server";
import {
  WORLD_RADIO_COUNTRIES,
  type RadioCountryEntry,
} from "@/features/radio/types/liveRadio";
import { fetchRadioBrowserJson } from "@/lib/radio/radioBrowser";
import { enforceRateLimit } from "@/lib/security/guards";

interface RawCountryCodeItem {
  name?: string;
  stationcount?: number;
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "radio-countries", 60, 60_000);
  if (rateLimited) return rateLimited;
  const raw = await fetchRadioBrowserJson<RawCountryCodeItem[]>(
    "/json/countrycodes?order=stationcount&reverse=true&hidebroken=true",
    5500,
    3600
  );

  if (!Array.isArray(raw)) {
    const fallback: RadioCountryEntry[] = WORLD_RADIO_COUNTRIES.filter(
      (c) => c.code !== "ALL"
    ).map((c) => ({ code: c.code, stationCount: 0 }));

    return NextResponse.json(
      { countries: fallback, source: "fallback" },
      { headers: { "Cache-Control": "public, s-maxage=300" } }
    );
  }

  const seen = new Set<string>();
  const countries: RadioCountryEntry[] = [];

  for (const item of raw) {
    const code = (item.name || "").trim().toUpperCase();
    const count =
      typeof item.stationcount === "number" ? item.stationcount : 0;
    if (!/^[A-Z]{2}$/.test(code) || count <= 0 || seen.has(code)) {
      continue;
    }
    seen.add(code);
    countries.push({ code, stationCount: count });
  }

  return NextResponse.json(
    { countries, source: "radio-browser" },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
