import { NextResponse, type NextRequest } from "next/server";
import { getSeasonStandings } from "@/features/standings/services/standingsService";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { enforceRateLimit } from "@/lib/security/guards";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-standings", 60, 60_000);
  if (rateLimited) return rateLimited;

  const rawSeason = request.nextUrl.searchParams.get("season");
  const parsed = rawSeason ? Number.parseInt(rawSeason, 10) : CURRENT_F1_SEASON;
  const season =
    Number.isFinite(parsed) && parsed >= 1950 && parsed <= CURRENT_F1_SEASON
      ? parsed
      : CURRENT_F1_SEASON;

  try {
    const bundle = await getSeasonStandings(season);

    return NextResponse.json(bundle, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load season standings" },
      { status: 502 }
    );
  }
}
