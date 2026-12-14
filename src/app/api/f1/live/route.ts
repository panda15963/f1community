import { NextResponse } from "next/server";
import { fetchLiveF1Snapshot } from "@/lib/api/f1ExternalApi";

export async function GET() {
  const snapshot = await fetchLiveF1Snapshot();
  return NextResponse.json(snapshot);
}
