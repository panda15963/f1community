import { NextResponse, type NextRequest } from "next/server";
import { resolveTrustedGeoFromRequest } from "@/lib/security/geo";

/**
 * Returns server-verified country & Korea region status derived strictly from
 * trusted edge headers or the httpOnly HMAC-SHA256 signed f1-geo cookie.
 */
export async function GET(request: NextRequest) {
  const geo = await resolveTrustedGeoFromRequest(request);

  return NextResponse.json(
    {
      countryCode: geo.countryCode,
      isKorea: geo.isKorea,
      isTor: geo.isTor,
      verified: geo.verified,
    },
    {
      headers: {
        "Cache-Control": "no-store, private",
      },
    }
  );
}
