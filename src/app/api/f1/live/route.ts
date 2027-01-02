import { NextResponse, type NextRequest } from "next/server";
import { fetchLiveF1Snapshot } from "@/lib/api/f1ExternalApi";
import { enforceRateLimit } from "@/lib/security/guards";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "f1-live", 60, 60_000);
  if (rateLimited) return rateLimited;

  try {
    const snapshot = await fetchLiveF1Snapshot();
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load live F1 snapshot" },
      { status: 502 }
    );
  }
}
