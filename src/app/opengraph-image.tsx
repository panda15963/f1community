import { ImageResponse } from "next/og";

export const alt = "F1 Community — 2026 Telemetry, Race Calendar & Fan Hub";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #101016 0%, #15151E 55%, #230A0D 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "10px",
            background: "#E10600",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                background: "#E10600",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: "28px",
                padding: "8px 18px",
                borderRadius: "8px",
                letterSpacing: "0.08em",
              }}
            >
              F1
            </div>
            <div
              style={{
                fontSize: "28px",
                fontWeight: 900,
                letterSpacing: "0.14em",
              }}
            >
              COMMUNITY
            </div>
          </div>

          <div
            style={{
              border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: "999px",
              padding: "8px 20px",
              fontSize: "18px",
              fontWeight: 700,
              color: "#E4E4E7",
              letterSpacing: "0.12em",
            }}
          >
            2026 SEASON HUB
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            Race Calendar, Circuit Telemetry & Fan Paddock
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#A1A1AA",
              lineHeight: 1.4,
            }}
          >
            Live Standings · S1/S2/S3 GPS Circuits · Predictions · H2H Compare ·
            Championship Simulator
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#D4D4D8",
          }}
        >
          <div style={{ display: "flex", gap: "24px" }}>
            <span style={{ color: "#E10600", fontWeight: 800 }}>● S1</span>
            <span style={{ color: "#06B6D4", fontWeight: 800 }}>● S2</span>
            <span style={{ color: "#F59E0B", fontWeight: 800 }}>● S3</span>
            <span style={{ color: "#22C55E", fontWeight: 800 }}>● DRS</span>
          </div>
          <div style={{ color: "#71717A" }}>f1community.vercel.app</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
