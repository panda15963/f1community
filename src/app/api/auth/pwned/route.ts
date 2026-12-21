import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/security/guards";

const PREFIX_REGEX = /^[0-9A-F]{5}$/;

/**
 * Proxies HaveIBeenPwned k-Anonymity range queries using ONLY the first 5 SHA-1 hex chars.
 * The user's actual password never leaves their browser.
 */
export async function GET(request: Request) {
  const rateLimited = enforceRateLimit(request, "auth-pwned", 40, 60_000);
  if (rateLimited) return rateLimited;
  const { searchParams } = new URL(request.url);
  const prefix = (searchParams.get("prefix") ?? "").trim().toUpperCase();

  if (!PREFIX_REGEX.test(prefix)) {
    return NextResponse.json({ error: "Invalid hash prefix." }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        "Add-Padding": "true",
        "User-Agent": "F1Community-PasswordCheck",
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      return new NextResponse("", { status: 200 });
    }

    const body = await res.text();
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    // Fail open if external HIBP API is temporarily unreachable
    return new NextResponse("", { status: 200 });
  } finally {
    clearTimeout(timeout);
  }
}
