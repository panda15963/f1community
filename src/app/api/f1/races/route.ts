import { NextResponse, type NextRequest } from "next/server";
import {
  FIRST_F1_CALENDAR_SEASON,
  LAST_F1_CALENDAR_SEASON,
} from "@/features/race/data/f1CalendarArchive";
import { getSeasonCalendarBundle } from "@/features/race/services/raceArchiveService";
import { NEXT_F1_SEASON } from "@/lib/constants/f1";
import { enforceRateLimit } from "@/lib/security/guards";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-races", 60, 60_000);
  if (rateLimited) return rateLimited;

  const rawSeason = request.nextUrl.searchParams.get("season");
  const parsed = rawSeason ? Number.parseInt(rawSeason, 10) : NEXT_F1_SEASON;
  const season =
    Number.isFinite(parsed) &&
    parsed >= FIRST_F1_CALENDAR_SEASON &&
    parsed <= LAST_F1_CALENDAR_SEASON
      ? parsed
      : NEXT_F1_SEASON;

  try {
    const bundle = await getSeasonCalendarBundle(season);

    return NextResponse.json(bundle, {
      headers: {
        "Cache-Control":
          season < 2026
            ? "public, s-maxage=86400, stale-while-revalidate=604800"
            : "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load race calendar" },
      { status: 502 }
    );
  }
}
