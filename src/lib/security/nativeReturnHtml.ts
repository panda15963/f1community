import { NextResponse } from "next/server";

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Builds a 200 OK HTML handoff page that reliably returns control from
 * Chrome Custom Tabs / Samsung Internet back into the native Capacitor app.
 *
 * Why HTML instead of a bare 302 to `com.f1community.app://`:
 * 1. Service Workers in Chrome cannot follow non-HTTP 302 redirects via fetch().
 * 2. Some Android browsers (notably Samsung Internet and strict Chrome builds)
 *    ignore or block non-intent custom scheme 302s, whereas Android `intent://`
 *    + a visible user-gesture fallback button works 100% reliably.
 */
export function createNativeAppReturnResponse(options: {
  path: "/callback" | "/spotify";
  params: URLSearchParams;
  clearCookies?: string[];
}): NextResponse {
  const query = options.params.toString();
  const suffix = query ? `?${query}` : "";
  const schemeUrl = `com.f1community.app://auth${options.path}${suffix}`;
  const androidIntentUrl = `intent://auth${options.path}${suffix}#Intent;scheme=com.f1community.app;package=com.f1community.app;end`;

  const safeIntentAttr = escapeHtmlAttr(androidIntentUrl);
  const safeSchemeAttr = escapeHtmlAttr(schemeUrl);

  const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <title>F1 Community — 앱으로 돌아가는 중</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #101016;
      color: #f4f4f6;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .card {
      width: 100%;
      max-width: 380px;
      background: #181822;
      border: 1px solid #2b2b3a;
      border-top: 3px solid #e10600;
      border-radius: 16px;
      padding: 28px 24px;
      text-align: center;
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.45);
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.16em;
      color: #e10600;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 20px;
      font-weight: 800;
    }
    p {
      margin: 0 0 22px;
      font-size: 13px;
      line-height: 1.55;
      color: #a1a1b5;
    }
    .btn {
      display: block;
      width: 100%;
      padding: 13px 16px;
      border-radius: 10px;
      background: #e10600;
      color: #ffffff;
      font-size: 14px;
      font-weight: 800;
      text-decoration: none;
    }
    .sublink {
      display: inline-block;
      margin-top: 14px;
      font-size: 12px;
      color: #a1a1b5;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge">F1 COMMUNITY</div>
    <h1>로그인 인증 완료</h1>
    <p>F1 Community 앱으로 자동 이동 중입니다.<br />잠시 후에도 이동하지 않으면 아래 버튼을 눌러주세요.</p>
    <a id="open-app-btn" class="btn" href="${safeIntentAttr}">F1 Community 앱으로 돌아가기 →</a>
    <a class="sublink" href="${safeSchemeAttr}">직접 열기 (대체 링크)</a>
  </main>
  <script>
    (function () {
      var isAndroid = /Android/i.test(navigator.userAgent);
      var intentUrl = ${JSON.stringify(androidIntentUrl)};
      var schemeUrl = ${JSON.stringify(schemeUrl)};
      var btn = document.getElementById("open-app-btn");
      if (btn && !isAndroid) {
        btn.setAttribute("href", schemeUrl);
      }
      var primary = isAndroid ? intentUrl : schemeUrl;
      try {
        window.location.replace(primary);
      } catch (e) {}
      if (isAndroid) {
        setTimeout(function () {
          if (document.visibilityState === "visible") {
            try {
              window.location.href = schemeUrl;
            } catch (e) {}
          }
        }, 700);
      }
    })();
  </script>
</body>
</html>`;

  const response = new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });

  for (const cookieName of options.clearCookies ?? []) {
    response.cookies.delete(cookieName);
  }

  return response;
}
