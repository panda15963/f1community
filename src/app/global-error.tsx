"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#101016",
          color: "#F4F4F5",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            borderRadius: "16px",
            border: "1px solid rgba(225,6,0,0.45)",
            backgroundColor: "#15151E",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "999px",
              backgroundColor: "rgba(225,6,0,0.16)",
              color: "#FF4D4D",
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.18em",
            }}
          >
            RED FLAG · CRITICAL ERROR
          </div>
          <h1 style={{ marginTop: "16px", fontSize: "24px", fontWeight: 900 }}>
            F1 Community
          </h1>
          <p
            style={{
              marginTop: "8px",
              fontSize: "13px",
              lineHeight: 1.6,
              color: "#A1A1AA",
            }}
          >
            예기치 않은 오류가 발생했습니다. 아래 버튼을 눌러 세션을 다시
            시작해 주세요.
          </p>
          {error.digest ? (
            <p
              style={{
                marginTop: "12px",
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#71717A",
              }}
            >
              REF: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "20px",
              cursor: "pointer",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#E10600",
              color: "#FFFFFF",
              padding: "10px 20px",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            다시 시도 · Reload
          </button>
        </div>
      </body>
    </html>
  );
}
