"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CircuitTelemetryResponse } from "@/app/api/f1/circuit-telemetry/route";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { SECTOR_COLORS } from "../constants/circuitMapMeta";
import {
  getCircuitTrackSpec,
  type CircuitBiome,
} from "../constants/trackPaths";

export type TrackRenderMode = "gps" | "isometric" | "openf1";

interface CircuitTrackVisualizerProps {
  circuitId: string;
  mode: TrackRenderMode;
  size?: "card" | "detail";
  animateCar?: boolean;
  className?: string;
}

const telemetryCache = new Map<string, CircuitTelemetryResponse>();

const BIOME_PALETTES: Record<
  CircuitBiome,
  {
    bgClass: string;
    slabTop: string;
    slabSide: string;
    accentGlow: string;
    labelEn: string;
    labelKo: string;
  }
> = {
  "desert-night": {
    bgClass:
      "bg-gradient-to-br from-[#2a1912] via-[#17121b] to-[#0b0c14]",
    slabTop: "#33221c",
    slabSide: "#1f1310",
    accentGlow: "rgba(245, 158, 11, 0.25)",
    labelEn: "DESERT NIGHT",
    labelKo: "사막 나이트",
  },
  "harbor-street": {
    bgClass:
      "bg-gradient-to-br from-[#0e2a38] via-[#101c2b] to-[#0a101b]",
    slabTop: "#173242",
    slabSide: "#0c1d28",
    accentGlow: "rgba(6, 182, 212, 0.25)",
    labelEn: "HARBOR CIRCUIT",
    labelKo: "해안 시가지",
  },
  "forest-mountain": {
    bgClass:
      "bg-gradient-to-br from-[#122a20] via-[#111c1b] to-[#0b1014]",
    slabTop: "#1c362a",
    slabSide: "#0f2018",
    accentGlow: "rgba(16, 185, 129, 0.24)",
    labelEn: "ALPINE FOREST",
    labelKo: "산악 · 숲",
  },
  "classic-park": {
    bgClass:
      "bg-gradient-to-br from-[#1a241f] via-[#151722] to-[#0d0e15]",
    slabTop: "#25302a",
    slabSide: "#141a17",
    accentGlow: "rgba(225, 6, 0, 0.24)",
    labelEn: "CLASSIC GP",
    labelKo: "클래식 서킷",
  },
  "city-night": {
    bgClass:
      "bg-gradient-to-br from-[#1b122b] via-[#141322] to-[#090912]",
    slabTop: "#251d36",
    slabSide: "#140f20",
    accentGlow: "rgba(225, 6, 0, 0.28)",
    labelEn: "STREET NIGHT",
    labelKo: "도심 나이트",
  },
};

function formatLapTime(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds)) return "";
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(3).padStart(6, "0");
  return `${m}:${s}`;
}

function CheckeredStartStrip({
  x,
  y,
  angleDeg,
}: {
  x: number;
  y: number;
  angleDeg: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angleDeg})`}>
      <rect
        x="-3"
        y="-7.5"
        width="6"
        height="15"
        rx="1"
        fill="#0B0B10"
        stroke="#FFFFFF"
        strokeWidth="1"
      />
      <rect x="-2.2" y="-6.7" width="2.2" height="2.7" fill="#FFFFFF" />
      <rect x="0" y="-4" width="2.2" height="2.7" fill="#FFFFFF" />
      <rect x="-2.2" y="-1.3" width="2.2" height="2.6" fill="#FFFFFF" />
      <rect x="0" y="1.3" width="2.2" height="2.7" fill="#FFFFFF" />
      <rect x="-2.2" y="4" width="2.2" height="2.7" fill="#FFFFFF" />
    </g>
  );
}

function FlowingTrackArrows({
  path,
  active,
  size = "md",
}: {
  path: string;
  active: boolean;
  size?: "md" | "lg";
}) {
  if (!active || !path) return null;
  const arrowPath =
    size === "lg"
      ? "M-4.8 -3.6 L5.2 0 L-4.8 3.6 L-2.1 0 Z"
      : "M-4.6 -3.5 L5 0 L-4.6 3.5 L-2 0 Z";

  return (
    <>
      {[0, 1, 2].map((idx) => {
        const beginOffset = `${-(idx * 3)}s`;
        return (
          <g key={idx}>
            <path
              d={arrowPath}
              fill={SECTOR_COLORS.s1}
              stroke="#FFFFFF"
              strokeWidth="1.35"
              strokeLinejoin="round"
            >
              <animate
                attributeName="fill"
                values={`${SECTOR_COLORS.s1};${SECTOR_COLORS.s2};${SECTOR_COLORS.s3}`}
                keyTimes="0;0.3333;0.6667"
                calcMode="discrete"
                dur="9s"
                begin={beginOffset}
                repeatCount="indefinite"
              />
            </path>
            <animateMotion
              dur="9s"
              begin={beginOffset}
              repeatCount="indefinite"
              rotate="auto"
              path={path}
            />
          </g>
        );
      })}
    </>
  );
}

export function CircuitTrackVisualizer({
  circuitId,
  mode,
  size = "card",
  animateCar = false,
  className,
}: CircuitTrackVisualizerProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const uid = useId().replace(/:/g, "");
  const spec = getCircuitTrackSpec(circuitId);
  const biome = BIOME_PALETTES[spec.biome];

  const [telemetry, setTelemetry] = useState<CircuitTelemetryResponse | null>(
    () => telemetryCache.get(circuitId) ?? null
  );
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Pause SVG SMIL animations when scrolled offscreen or when user prefers reduced motion
  useEffect(() => {
    if (!animateCar) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPrefersReducedMotion(Boolean(mq?.matches));
    syncMotion();
    mq?.addEventListener?.("change", syncMotion);

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsVisible(entry.isIntersecting);
        },
        { rootMargin: "120px" }
      );
      observer.observe(el);
    }

    return () => {
      mq?.removeEventListener?.("change", syncMotion);
      observer?.disconnect();
    };
  }, [animateCar]);

  const shouldAnimate = animateCar && isVisible && !prefersReducedMotion;

  useEffect(() => {
    if (mode !== "openf1") return;
    const cached = telemetryCache.get(circuitId);
    if (cached) {
      queueMicrotask(() => setTelemetry(cached));
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoadingTelemetry(true);
      try {
        const res = await fetch(
          `/api/f1/circuit-telemetry?circuitId=${encodeURIComponent(circuitId)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as CircuitTelemetryResponse;
        if (!controller.signal.aborted) {
          telemetryCache.set(circuitId, data);
          setTelemetry(data);
        }
      } catch {
        // Ignore aborts / transient failures
      } finally {
        if (!controller.signal.aborted) {
          setLoadingTelemetry(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [circuitId, mode]);

  const isDetail = size === "detail";
  const heightCls = isDetail ? "h-52 sm:h-56" : "h-40";

  // ---------------------------------------------------------------------------
  // MODE 2: 3D ISOMETRIC DIORAMA ILLUSTRATION
  // ---------------------------------------------------------------------------
  if (mode === "isometric") {
    return (
      <div
        ref={containerRef}
        className={cn(
          "relative flex flex-col justify-between overflow-hidden rounded-lg border border-f1-border p-3 text-white",
          biome.bgClass,
          heightCls,
          className
        )}
      >
        {/* Subtle radial spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${biome.accentGlow}, transparent 68%)`,
          }}
        />

        {/* Top Biome Badge */}
        <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-wider uppercase">
          <span className="rounded bg-black/40 px-1.5 py-0.5 text-zinc-200">
            3D · {isKo ? biome.labelKo : biome.labelEn}
          </span>
          <span className="text-zinc-300">
            {spec.turns}T · {spec.drsZones} DRS
          </span>
        </div>

        {/* 3D Isometric Extruded Track Stage (padded viewBox so full track + slab never clips) */}
        <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-1">
          <div
            className="flex h-full w-full items-center justify-center transition-transform duration-500"
            style={{
              transform: isDetail
                ? "perspective(540px) rotateX(38deg) rotateZ(-10deg) scale(0.95)"
                : "perspective(480px) rotateX(36deg) rotateZ(-9deg) scale(0.92)",
            }}
          >
            <svg
              viewBox="-24 -20 268 176"
              preserveAspectRatio="xMidYMid meet"
              className="h-full w-full drop-shadow-[0_10px_12px_rgba(0,0,0,0.6)]"
              fill="none"
              aria-hidden="true"
            >
              {/* 3D Diorama Base Plinth (generous padding around full circuit) */}
              <rect
                x="-4"
                y="2"
                width="228"
                height="136"
                rx="16"
                fill={biome.slabSide}
              />
              <rect
                x="-4"
                y="-4"
                width="228"
                height="136"
                rx="16"
                fill={biome.slabTop}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.2"
              />
              {/* Subtle topographic contour grid on the 3D slab */}
              <path
                d="M14 28 H206 M14 64 H206 M14 100 H206 M66 8 V120 M154 8 V120"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="0.8"
              />

              {/* Layer 1: Track Ground Drop Shadow */}
              <path
                d={spec.d}
                transform="translate(0, 6)"
                stroke="rgba(0,0,0,0.65)"
                strokeWidth="9.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Layer 2: Raised Track Kerb / Concrete Rim */}
              <path
                d={spec.d}
                transform="translate(0, 2.5)"
                stroke="#475569"
                strokeWidth="8.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Layer 3: Asphalt Surface */}
              <path
                d={spec.d}
                stroke="#18181B"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Layer 4: Illuminated Red-White Racing Line */}
              <path
                d={spec.d}
                stroke="#E10600"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={spec.d}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="0.9"
                strokeDasharray="4 7"
                strokeLinecap="round"
              />

              {/* 3D Checkered Start/Finish Gantry Strip */}
              <CheckeredStartStrip
                x={spec.startX}
                y={spec.startY}
                angleDeg={spec.angleDeg}
              />

              <FlowingTrackArrows
                path={spec.d}
                active={shouldAnimate}
                size="lg"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 3: OPENF1 REAL CAR TELEMETRY TRACE
  // ---------------------------------------------------------------------------
  if (mode === "openf1") {
    const activeData =
      telemetry && telemetry.circuitId === circuitId ? telemetry : null;
    const hasOpenF1 =
      activeData?.source === "openf1" &&
      Boolean(activeData.svgPath) &&
      (activeData.speedSegments?.length ?? 0) > 0;

    return (
      <div
        ref={containerRef}
        className={cn(
          "f1-telemetry-grid relative flex flex-col justify-between overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt p-3",
          heightCls,
          className
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-wider uppercase">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded px-1.5 py-0.5",
              hasOpenF1
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-f1-chip text-f1-text-muted"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                hasOpenF1 ? "bg-emerald-500" : "bg-f1-text-muted"
              )}
            />
            {loadingTelemetry
              ? isKo
                ? "OPENF1 수신 중..."
                : "LOADING OPENF1..."
              : hasOpenF1
                ? `OPENF1 · ${activeData.sessionYear} #${activeData.driverNumber}`
                : isKo
                  ? "OPENF1 미기록 · GPS 폴백"
                  : "NO OPENF1 · GPS FALLBACK"}
          </span>
          {hasOpenF1 && activeData.lapDuration ? (
            <span className="text-f1-text-secondary tabular-nums">
              {formatLapTime(activeData.lapDuration)}
            </span>
          ) : null}
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center py-1">
          <svg
            viewBox="-14 -14 248 158"
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {hasOpenF1 && activeData.speedSegments ? (
              <>
                <path
                  d={activeData.svgPath}
                  stroke="rgba(128,128,144,0.28)"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {activeData.speedSegments.map((seg, idx) => (
                  <path
                    key={idx}
                    d={seg.d}
                    stroke={seg.color}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                ))}
                {typeof activeData.startX === "number" &&
                typeof activeData.startY === "number" ? (
                  <circle
                    cx={activeData.startX}
                    cy={activeData.startY}
                    r="3.2"
                    fill="#FFFFFF"
                    stroke="#E10600"
                    strokeWidth="1.6"
                  />
                ) : null}
                <FlowingTrackArrows
                  path={activeData.svgPath ?? ""}
                  active={shouldAnimate}
                />
              </>
            ) : (
              <>
                <path
                  d={spec.d}
                  stroke="currentColor"
                  strokeOpacity="0.16"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={spec.d}
                  stroke="#E10600"
                  strokeWidth="2.4"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <CheckeredStartStrip
                  x={spec.startX}
                  y={spec.startY}
                  angleDeg={spec.angleDeg}
                />
                <FlowingTrackArrows path={spec.d} active={shouldAnimate} />
              </>
            )}
          </svg>
        </div>

        {/* Speed Heatmap Legend */}
        <div className="flex shrink-0 items-center justify-between font-mono text-[9px] text-f1-text-muted">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              {isKo ? "브레이킹" : "BRAKE"}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {isKo ? "코너" : "MID"}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {isKo ? "전개" : "FULL"}
            </span>
          </div>
          {hasOpenF1 && activeData.pointCount ? (
            <span>{activeData.pointCount} pts</span>
          ) : null}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 1 (DEFAULT): PRECISION GPS F1 BROADCAST SVG (S1 / S2 / S3 SECTORS)
  // ---------------------------------------------------------------------------
  return (
    <div
      ref={containerRef}
      className={cn(
        "f1-telemetry-grid relative flex flex-col justify-between overflow-hidden rounded-lg border border-f1-border bg-f1-bg-alt p-3",
        heightCls,
        className
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 font-mono text-[9px] font-bold tracking-wider text-f1-text-muted uppercase">
        <span>GPS · {spec.turns} TURNS</span>
        <span>{spec.drsZones} DRS</span>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center py-1">
        <svg
          viewBox="-14 -14 248 158"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Asphalt Casing */}
          <path
            d={spec.d}
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="8.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sector 1 (0% -> 33%): F1 Red */}
          <path
            d={spec.d}
            pathLength={100}
            stroke="#E10600"
            strokeWidth="3.4"
            strokeDasharray="33.5 100"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#glow-${uid})`}
          />

          {/* Sector 2 (33% -> 66%): Telemetry Cyan */}
          <path
            d={spec.d}
            pathLength={100}
            stroke="#06B6D4"
            strokeWidth="3.4"
            strokeDasharray="33.5 100"
            strokeDashoffset="-33.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sector 3 (66% -> 100%): Sector Amber */}
          <path
            d={spec.d}
            pathLength={100}
            stroke="#F59E0B"
            strokeWidth="3.4"
            strokeDasharray="34 100"
            strokeDashoffset="-66.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Checkered Flag Pattern Start/Finish Strip */}
          <CheckeredStartStrip
            x={spec.startX}
            y={spec.startY}
            angleDeg={spec.angleDeg}
          />

          {/* Flowing Directional Arrows */}
          <FlowingTrackArrows path={spec.d} active={shouldAnimate} />
        </svg>
      </div>

      {/* S1 / S2 / S3 Legend */}
      <div className="flex shrink-0 items-center justify-between font-mono text-[9px] font-bold text-f1-text-muted">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-f1-red" />
            S1
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
            S2
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            S3
          </span>
        </div>
        <span>START/FINISH</span>
      </div>
    </div>
  );
}
