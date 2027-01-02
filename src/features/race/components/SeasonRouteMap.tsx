"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { SyncedEmbedMapStage } from "@/components/common/SyncedEmbedMapStage";
import { env } from "@/config/env";
import { ROUTES } from "@/lib/constants/routes";
import {
  loadGoogleMapsJsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsMapInstance,
  type GoogleMapsNamespace,
} from "@/lib/maps/googleMapsLoader";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/formatDate";
import { useI18n } from "@/stores/localeStore";
import type { Race } from "../types/race";
import {
  computeSeasonTourSummary,
  type SeasonTourSummary,
} from "../utils/seasonTourStats";

interface SeasonRouteMapProps {
  season: number;
  races: Race[];
  summary?: SeasonTourSummary;
  isLoading?: boolean;
}

// Equirectangular projection matching 1000 x 480 world viewport
function projectWorld(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 1000;
  const y = ((80 - lat) / 138) * 480;
  return { x, y };
}

function toLandPath(coords: [number, number][]): string {
  return (
    coords
      .map(([lon, lat], idx) => {
        const { x, y } = projectWorld(lat, lon);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

const WORLD_POLYGONS: [number, number][][] = [
  [[-166, 65], [-142, 70], [-115, 69], [-92, 63], [-78, 61], [-64, 58], [-55, 51], [-66, 44], [-75, 36], [-81, 25], [-84, 30], [-97, 26], [-97, 19], [-88, 16], [-79, 9], [-84, 10], [-95, 16], [-105, 20], [-112, 27], [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-162, 56]],
  [[-52, 60], [-42, 60], [-22, 70], [-20, 78], [-45, 81], [-60, 76], [-54, 67]],
  [[-79, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-54, -35], [-64, -41], [-68, -54], [-74, -52], [-72, -36], [-71, -18], [-81, -5], [-78, 2]],
  [[-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 69], [30, 70], [42, 66], [42, 52], [38, 46], [28, 41], [23, 37], [18, 40], [16, 38], [12, 42], [9, 44], [5, 43], [0, 39], [-5, 36]],
  [[-6, 50], [1.5, 51], [1.5, 53], [-1, 55], [-3, 58.5], [-6, 57], [-5, 53]],
  [[-17, 15], [-13, 28], [-6, 35], [10, 37], [15, 32], [25, 32], [33, 31], [43, 12], [51, 11], [41, -2], [40, -15], [35, -25], [27, -33], [18, -34], [14, -22], [12, -6], [9, 4], [-5, 5], [-16, 11]],
  [[27, 41], [40, 42], [48, 46], [56, 52], [65, 68], [105, 74], [140, 72], [172, 65], [160, 56], [142, 53], [135, 43], [129, 35], [122, 39], [121, 31], [114, 22], [108, 16], [104, 2], [98, 16], [88, 22], [77, 8], [72, 21], [62, 25], [56, 26], [51, 25], [59, 22], [44, 13], [35, 29], [36, 36]],
  [[130, 31], [133, 33], [137, 34.5], [141, 36], [141.5, 41], [145, 43.5], [141, 45], [139.5, 40], [136, 37], [131, 34]],
  [[95, 5], [105, -6], [115, -8], [117, 1], [108, 2], [101, 0]],
  [[114, -22], [122, -17], [131, -12], [136, -12], [143, -11], [153, -27], [150, -37], [141, -38.5], [131, -32], [115, -34], [113, -26]],
  [[167, -46], [174, -41], [178, -37], [174, -35], [171, -42]],
];
const WORLD_LAND_PATHS = WORLD_POLYGONS.map(toLandPath);

function buildCurvedLegPath(
  from: { x: number; y: number },
  to: { x: number; y: number }
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const lift = Math.min(72, dist * 0.22);
  // Gently arc northward/perpendicularly so long flights look like great-circle air routes
  const cx = mx;
  const cy = Math.max(12, my - lift);
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

export function SeasonRouteMap({
  season,
  races,
  summary,
  isLoading = false,
}: SeasonRouteMapProps) {
  const { locale, dateLocale } = useI18n();
  const isKo = locale === "ko";
  const hasGoogleApiKey = Boolean(env.googleMapsApiKey);

  const computedSummary = useMemo(
    () => (summary ? null : computeSeasonTourSummary(races)),
    [summary, races]
  );
  const tourSummary = summary ?? computedSummary!;
  const mappedRounds = tourSummary.rounds;
  const totalDistanceKm = tourSummary.totalTravelKm;
  const longestLeg = tourSummary.longestLeg;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlayingTour, setIsPlayingTour] = useState(false);
  const [showGoogleDetail, setShowGoogleDetail] = useState(false);
  const [gmapsReady, setGmapsReady] = useState(false);
  const [gmapsFailed, setGmapsFailed] = useState(false);

  const showGoogleCanvas = hasGoogleApiKey && !gmapsFailed;

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const gmapsApiRef = useRef<GoogleMapsNamespace | null>(null);
  const mapInstanceRef = useRef<GoogleMapsMapInstance | null>(null);
  const overlaysRef = useRef<Array<{ setMap: (m: unknown) => void }>>([]);
  const markersRef = useRef<Array<{ setMap: (m: unknown) => void }>>([]);

  const safeIndex =
    mappedRounds.length > 0
      ? Math.min(activeIndex, mappedRounds.length - 1)
      : 0;
  const activeRound = mappedRounds[safeIndex] ?? null;
  const cumulativeProgressPct =
    activeRound && totalDistanceKm > 0
      ? Math.min(
          100,
          Math.round((activeRound.cumulativeDistanceKm / totalDistanceKm) * 100)
        )
      : 0;

  // Auto-step tour animation (R1 -> R2 -> ... -> Final)
  useEffect(() => {
    if (!isPlayingTour || mappedRounds.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev + 1 >= mappedRounds.length) {
          setIsPlayingTour(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlayingTour, mappedRounds.length]);

  // Subscribe to Google Maps auth/billing failures so SVG fallback activates cleanly
  useEffect(() => {
    return subscribeGoogleMapsAuthFailure(() => {
      setGmapsFailed(true);
      setGmapsReady(false);
    });
  }, []);

  // Mount & redraw native Google Maps JS API route polyline when season changes
  useEffect(() => {
    if (!showGoogleCanvas || mappedRounds.length === 0) return;
    let cancelled = false;
    let rafId: number | null = null;

    void loadGoogleMapsJsApi(env.googleMapsApiKey, locale)
      .then((gmaps) => {
        if (cancelled || !mapContainerRef.current) return;
        gmapsApiRef.current = gmaps;

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new gmaps.Map(mapContainerRef.current, {
            center: mappedRounds[0].coords,
            zoom: 2,
            mapTypeId: "hybrid",
            backgroundColor: "#0B0B10",
            scrollwheel: true,
            gestureHandling: "greedy",
            disableDefaultUI: true,
            clickableIcons: false,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
            cameraControl: false,
            panControl: false,
            rotateControl: false,
            keyboardShortcuts: false,
            zoomControl: false,
          });
        }

        setGmapsReady(true);

        const map = mapInstanceRef.current;
        // Clear previous season route polyline
        for (const ov of overlaysRef.current) ov.setMap(null);
        overlaysRef.current = [];

        const bounds = new gmaps.LatLngBounds();
        const path = mappedRounds.map((r) => {
          bounds.extend(r.coords);
          return r.coords;
        });

        const getStageColorForPct = (pct: number) =>
          pct < 33.333
            ? "#10B981" // Opening leg (Emerald)
            : pct < 66.667
              ? "#E10600" // Mid-season rounds (F1 Red)
              : "#F59E0B"; // Championship finale run-in (Gold)

        const buildRouteIcons = (shiftPct: number) =>
          [0, 25, 50, 75].map((base) => {
            const pct = (base + shiftPct) % 100;
            return {
              icon: {
                path: gmaps.SymbolPath.FORWARD_CLOSED_ARROW,
                scale: 3.3,
                fillColor: getStageColorForPct(pct),
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 1.4,
              },
              offset: `${pct.toFixed(2)}%`,
            };
          });

        // Full season ordered geodesic polyline (R1 -> Final) with animated directional arrows
        const routeLine = new gmaps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#E10600",
          strokeOpacity: 0.9,
          strokeWeight: 3,
          icons: buildRouteIcons(0),
          map,
        });
        overlaysRef.current.push(routeLine);

        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        if (!reducedMotion && path.length >= 2) {
          const tourDurationMs = Math.max(12_000, path.length * 800);
          let lastTs = 0;
          const step = (ts: number) => {
            if (cancelled) return;
            if (ts - lastTs >= 40) {
              lastTs = ts;
              const pct = ((ts % tourDurationMs) / tourDurationMs) * 100;
              routeLine.set("icons", buildRouteIcons(pct));
            }
            rafId = window.requestAnimationFrame(step);
          };
          rafId = window.requestAnimationFrame(step);
        }

        map.fitBounds?.(bounds, { top: 56, right: 20, bottom: 48, left: 20 });
      })
      .catch(() => {
        // Activate SVG fallback map cleanly when Google Maps fails to load
        if (!cancelled) {
          setGmapsFailed(true);
          setGmapsReady(false);
        }
      });

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      for (const ov of overlaysRef.current) ov.setMap(null);
      overlaysRef.current = [];
    };
  }, [showGoogleCanvas, mappedRounds, locale]);

  // Refit route bounds cleanly on mobile viewport / orientation resizes
  useEffect(() => {
    if (!gmapsReady || !mapContainerRef.current || mappedRounds.length === 0) {
      return;
    }
    const container = mapContainerRef.current;
    let timer: number | null = null;
    let prevWidth = container.clientWidth;

    const observer = new ResizeObserver(() => {
      const nextWidth = container.clientWidth;
      if (nextWidth === prevWidth || nextWidth === 0) return;
      prevWidth = nextWidth;
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const gmaps = gmapsApiRef.current;
        const map = mapInstanceRef.current;
        if (!gmaps || !map) return;
        const bounds = new gmaps.LatLngBounds();
        for (const r of mappedRounds) bounds.extend(r.coords);
        map.fitBounds?.(bounds, { top: 56, right: 20, bottom: 48, left: 20 });
      }, 160);
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [gmapsReady, mappedRounds]);

  // Update numbered round markers (1..N) without resetting zoom/pan or polyline animation
  useEffect(() => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (
      !showGoogleCanvas ||
      !gmapsReady ||
      !gmaps ||
      !map ||
      mappedRounds.length === 0
    ) {
      return;
    }

    for (const marker of markersRef.current) marker.setMap(null);
    markersRef.current = [];

    mappedRounds.forEach((item, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === mappedRounds.length - 1;
      const isSelected = idx === safeIndex;
      const fillColor = isFirst
        ? "#10B981"
        : isLast
          ? "#F59E0B"
          : isSelected
            ? "#FFFFFF"
            : "#E10600";

      const marker = new gmaps.Marker({
        position: item.coords,
        map,
        title: `R${item.race.round} · ${item.race.name} (${item.race.circuitName})`,
        label: {
          text: String(item.race.round),
          color: isSelected && !isFirst && !isLast ? "#E10600" : "#FFFFFF",
          fontSize: "10px",
          fontWeight: "900",
        },
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: isSelected ? 12 : isFirst || isLast ? 11 : 9,
          fillColor,
          fillOpacity: 1,
          strokeColor: "#0B0B10",
          strokeWeight: 1.8,
        },
        zIndex: isSelected ? 30 : isFirst || isLast ? 20 : 10,
      });
      marker.addListener?.("click", () => {
        setIsPlayingTour(false);
        setActiveIndex(idx);
      });
      markersRef.current.push(marker);
    });

    return () => {
      for (const marker of markersRef.current) marker.setMap(null);
      markersRef.current = [];
    };
  }, [showGoogleCanvas, gmapsReady, mappedRounds, safeIndex]);

  // Pan Google Map during playback
  useEffect(() => {
    if (isPlayingTour && activeRound && mapInstanceRef.current) {
      mapInstanceRef.current.panTo(activeRound.coords);
    }
  }, [isPlayingTour, activeRound]);

  // Build SVG legs & full animated path for the World Tour Route view
  const projectedPoints = useMemo(
    () =>
      mappedRounds.map((item) => ({
        ...item,
        pt: projectWorld(item.coords.lat, item.coords.lng),
      })),
    [mappedRounds]
  );

  const legPaths = useMemo(() => {
    const out: Array<{ d: string; fromIdx: number; toIdx: number }> = [];
    for (let i = 1; i < projectedPoints.length; i++) {
      out.push({
        d: buildCurvedLegPath(projectedPoints[i - 1].pt, projectedPoints[i].pt),
        fromIdx: i - 1,
        toIdx: i,
      });
    }
    return out;
  }, [projectedPoints]);

  const fullSeasonSvgPath = useMemo(() => {
    if (legPaths.length === 0) return "";
    return legPaths
      .map((leg, i) => (i === 0 ? leg.d : leg.d.replace(/^M[^Q]+/, "")))
      .join(" ");
  }, [legPaths]);

  if (isLoading) {
    return (
      <Card variant="default" className="p-10 text-center font-mono text-xs text-f1-text-muted">
        {isKo
          ? `${season} 시즌 월드 투어 경로를 불러오는 중...`
          : `Loading ${season} season world tour route...`}
      </Card>
    );
  }

  if (mappedRounds.length === 0) return null;

  const googleEmbedUrl = activeRound
    ? `https://maps.google.com/maps?ll=${activeRound.coords.lat},${activeRound.coords.lng}&t=k&z=14&hl=${isKo ? "ko" : "en"}&output=embed`
    : "";

  return (
    <Card variant="red" className="overflow-hidden p-4 sm:p-6">
      {/* Header + Tour Playback Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-f1-border pb-4">
        <div>
          <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-f1-red uppercase">
            {season} WORLD CHAMPIONSHIP TOUR · R01 → R
            {String(mappedRounds.length).padStart(2, "0")}
          </div>
          <h2 className="mt-0.5 font-display text-xl font-black text-f1-text">
            {isKo
              ? `${season} 시즌 그랑프리 세계 투어 경로 (1→${mappedRounds.length}라운드)`
              : `${season} Season Grand Prix World Route (R1 → R${mappedRounds.length})`}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {isKo
              ? "개막전(초록 1번)부터 최종전(골드 마지막 번호)까지 실제 개최 순서대로 화살표 경로를 표시합니다."
              : "Ordered great-circle path from the Season Opener (green #1) through every round to the Season Finale (gold)."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (!isPlayingTour && safeIndex >= mappedRounds.length - 1) {
                setActiveIndex(0);
              }
              setIsPlayingTour((prev) => !prev);
            }}
            className="uppercase"
          >
            {isPlayingTour
              ? isKo
                ? "⏸ 투어 일시정지"
                : "⏸ Pause Tour"
              : isKo
                ? "▶ R1→최종전 재생"
                : "▶ Play R1→Final"}
          </Button>

          {!showGoogleCanvas ? (
            <button
              type="button"
              onClick={() => setShowGoogleDetail((prev) => !prev)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-bold transition-colors",
                showGoogleDetail
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              )}
            >
              {showGoogleDetail
                ? isKo
                  ? "전체 세계 루트 보기"
                  : "Show Full World Route"
                : isKo
                  ? "선택 라운드 Google 지도"
                  : "Round Google Map"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Season Tour Metrics */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "개막전 (R01)" : "OPENER (R01)"}
          </div>
          <div className="mt-0.5 truncate font-display text-xs font-black text-emerald-600 dark:text-emerald-400">
            {mappedRounds[0].race.name}
          </div>
        </div>
        <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? `최종전 (R${String(mappedRounds.length).padStart(2, "0")})` : "FINALE"}
          </div>
          <div className="mt-0.5 truncate font-display text-xs font-black text-amber-600 dark:text-amber-400">
            {mappedRounds[mappedRounds.length - 1].race.name}
          </div>
        </div>
        <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "시즌 총 이동 거리" : "TOTAL TOUR DISTANCE"}
          </div>
          <div className="mt-0.5 font-mono text-sm font-black text-f1-text tabular-nums">
            {totalDistanceKm.toLocaleString()} km
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-bold text-cyan-700 tabular-nums dark:text-cyan-400">
            {isKo
              ? `🌍 지구 둘레 약 ${tourSummary.earthLaps.toFixed(2)}바퀴`
              : `🌍 ≈ ${tourSummary.earthLaps.toFixed(2)}× Earth`}
          </div>
        </div>
        <div className="rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "총 서킷 주행거리" : "TOTAL RACE DISTANCE"}
          </div>
          <div className="mt-0.5 font-mono text-sm font-black text-f1-text tabular-nums">
            {tourSummary.hasAllExactRaceDistances ? "" : "~"}
            {Math.round(tourSummary.totalRaceDistanceKm).toLocaleString()} km
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-semibold text-f1-text-muted tabular-nums">
            {tourSummary.hasAllExactRaceDistances
              ? `${tourSummary.totalKnownLaps.toLocaleString()} Laps`
              : isKo
                ? "FIA 규정 기준 추정 포함"
                : "Incl. FIA standard est."}
          </div>
        </div>
        <div className="col-span-2 rounded-lg border border-f1-border bg-f1-bg-alt px-3 py-2.5 sm:col-span-1">
          <div className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
            {isKo ? "최장 이동 구간" : "LONGEST FLIGHT LEG"}
          </div>
          <div className="mt-0.5 truncate font-mono text-xs font-bold text-f1-red tabular-nums">
            {longestLeg
              ? `R${longestLeg.from.race.round}→R${longestLeg.to.race.round} (${longestLeg.km.toLocaleString()} km)`
              : "-"}
          </div>
          {longestLeg ? (
            <div className="mt-0.5 truncate text-[10px] text-f1-text-muted">
              {longestLeg.from.race.country} → {longestLeg.to.race.country}
            </div>
          ) : null}
        </div>
      </div>

      {/* Main Map + Sequential Round List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="relative min-h-[380px] overflow-hidden rounded-xl border border-f1-border bg-[#0c1424] sm:min-h-[450px] lg:col-span-8">
          {showGoogleCanvas ? (
            <>
              <div ref={mapContainerRef} className="h-full min-h-[380px] w-full sm:min-h-[450px]" />
              {!gmapsReady ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0c1424]/80 font-mono text-xs text-zinc-300">
                  Loading Google Maps...
                </div>
              ) : null}
            </>
          ) : showGoogleDetail && activeRound ? (
            <SyncedEmbedMapStage
              key={`${activeRound.race.id}-detail`}
              iframeKey={`${activeRound.race.id}-k-${locale}`}
              src={googleEmbedUrl}
              title={`${activeRound.race.name} Google Maps`}
              className="min-h-[380px] sm:min-h-[450px]"
            />
          ) : (
            <div className="relative flex h-full min-h-[380px] w-full items-center justify-center bg-gradient-to-b from-[#0b192c] via-[#0e2238] to-[#081322] sm:min-h-[450px]">
              <svg
                viewBox="0 0 1000 480"
                className="h-full w-full"
                role="img"
                aria-label={`${season} F1 season world route map`}
              >
                {/* Latitude / Longitude Grid */}
                {[96, 192, 288, 384].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="1000"
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                ))}
                {[200, 400, 600, 800].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="480"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                ))}

                {/* Continents */}
                {WORLD_LAND_PATHS.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill="#1d352d"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1"
                  />
                ))}

                {/* Ordered Flight Legs R1 -> R2 -> ... -> Final */}
                {legPaths.map((leg) => {
                  const isActiveLeg = leg.toIdx === safeIndex;
                  const isVisited = leg.toIdx <= safeIndex;
                  return (
                    <path
                      key={`${leg.fromIdx}-${leg.toIdx}`}
                      d={leg.d}
                      fill="none"
                      stroke={
                        isActiveLeg
                          ? "#FFFFFF"
                          : isVisited
                            ? "#E10600"
                            : "rgba(225,6,0,0.48)"
                      }
                      strokeWidth={isActiveLeg ? "3" : "1.8"}
                      strokeDasharray={isActiveLeg ? undefined : "5 4"}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Stage-Colored Flowing Directional Arrows along full R1 -> Final path */}
                {fullSeasonSvgPath
                  ? [0, 1, 2].map((idx) => {
                      const durSec = Math.max(10, mappedRounds.length * 0.9);
                      const beginOffset = `${-(idx * (durSec / 3)).toFixed(2)}s`;
                      return (
                        <g key={idx}>
                          <path
                            d="M-6 -4.5 L6.5 0 L-6 4.5 L-2.6 0 Z"
                            fill="#10B981"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          >
                            <animate
                              attributeName="fill"
                              values="#10B981;#E10600;#F59E0B"
                              keyTimes="0;0.3333;0.6667"
                              calcMode="discrete"
                              dur={`${durSec}s`}
                              begin={beginOffset}
                              repeatCount="indefinite"
                            />
                          </path>
                          <animateMotion
                            dur={`${durSec}s`}
                            begin={beginOffset}
                            repeatCount="indefinite"
                            rotate="auto"
                            path={fullSeasonSvgPath}
                          />
                        </g>
                      );
                    })
                  : null}

                {/* Numbered Round Markers (1..N) */}
                {projectedPoints.map((item, idx) => {
                  const isFirst = idx === 0;
                  const isLast = idx === projectedPoints.length - 1;
                  const isSelected = idx === safeIndex;
                  const fill = isFirst
                    ? "#10B981"
                    : isLast
                      ? "#F59E0B"
                      : isSelected
                        ? "#FFFFFF"
                        : "#E10600";
                  const textColor =
                    isSelected && !isFirst && !isLast ? "#E10600" : "#FFFFFF";

                  return (
                    <g
                      key={item.race.id}
                      transform={`translate(${item.pt.x.toFixed(1)}, ${item.pt.y.toFixed(1)})`}
                      className="cursor-pointer"
                      onClick={() => {
                        setIsPlayingTour(false);
                        setActiveIndex(idx);
                      }}
                    >
                      {isSelected ? (
                        <circle
                          r="16"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          strokeOpacity="0.85"
                        />
                      ) : null}
                      <circle
                        r={isSelected ? "11" : isFirst || isLast ? "10" : "8.5"}
                        fill={fill}
                        stroke="#0B0B10"
                        strokeWidth="1.8"
                      />
                      <text
                        y="3.2"
                        textAnchor="middle"
                        fill={textColor}
                        fontSize={isSelected ? "10" : "8.5"}
                        fontWeight="900"
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        {item.race.round}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Legend */}
              <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-md border border-white/15 bg-black/65 px-3 py-1.5 font-mono text-[10px] font-bold text-zinc-200 backdrop-blur-xs">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  R1 {isKo ? "개막전" : "OPENER"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-f1-red" />
                  {isKo ? "진행 라운드" : "ROUND"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  R{mappedRounds.length} {isKo ? "최종전" : "FINALE"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Ordered Round-by-Round Itinerary (1 -> Last) */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-f1-border bg-f1-bg-alt lg:col-span-4">
          {activeRound ? (
            <div className="border-b border-f1-border bg-f1-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-f1-red px-2 py-0.5 font-mono text-[10px] font-black text-white uppercase">
                  R{String(activeRound.race.round).padStart(2, "0")} /{" "}
                  {mappedRounds.length}
                </span>
                <span className="font-mono text-[11px] text-f1-text-muted">
                  {formatDate(activeRound.race.raceDate, dateLocale)}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-base font-black text-f1-text">
                {activeRound.race.name}
              </h3>
              <p className="text-xs text-f1-text-secondary">
                {activeRound.race.circuitName} · {activeRound.race.country}
              </p>
              <div className="mt-2.5 space-y-2 rounded-lg border border-f1-border bg-f1-bg-alt p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-f1-red">
                    {activeRound.legDistanceKm > 0
                      ? `✈ +${activeRound.legDistanceKm.toLocaleString()} km`
                      : isKo
                        ? "🏁 시즌 개막전"
                        : "🏁 Season Opener"}
                  </span>
                  <span className="font-bold text-f1-text tabular-nums">
                    {isKo ? "누적" : "CUM"}{" "}
                    {activeRound.cumulativeDistanceKm.toLocaleString()} km (
                    {cumulativeProgressPct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-f1-border">
                  <div
                    className="h-full rounded-full bg-f1-red transition-all duration-300"
                    style={{ width: `${cumulativeProgressPct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-f1-text-secondary tabular-nums">
                    {isKo ? "레이스 거리" : "Race"}:{" "}
                    {activeRound.isRaceDistanceEstimated ? "~" : ""}
                    {activeRound.raceDistanceKm.toFixed(1)} km
                    {activeRound.laps ? ` (${activeRound.laps} Laps)` : ""}
                  </span>
                  <Link
                    href={`${ROUTES.races}/${activeRound.race.id}`}
                    className="font-display font-bold text-f1-red hover:underline"
                  >
                    {isKo ? "레이스 상세 →" : "Race Detail →"}
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          <div className="max-h-[310px] flex-1 divide-y divide-f1-border overflow-y-auto">
            {mappedRounds.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.race.id}
                  type="button"
                  onClick={() => {
                    setIsPlayingTour(false);
                    setActiveIndex(idx);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition-colors",
                    isSelected
                      ? "bg-f1-red/12 text-f1-text"
                      : "hover:bg-f1-surface/80"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-black",
                        idx === 0
                          ? "bg-emerald-500 text-white"
                          : idx === mappedRounds.length - 1
                            ? "bg-amber-500 text-black"
                            : isSelected
                              ? "bg-f1-red text-white"
                              : "bg-f1-surface text-f1-text-secondary"
                      )}
                    >
                      {item.race.round}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-display font-bold text-f1-text">
                        {item.race.name}
                      </div>
                      <div className="truncate text-[10px] text-f1-text-muted">
                        {item.race.circuitName}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div className="text-[10px] font-bold text-f1-text-secondary">
                      {item.legDistanceKm > 0
                        ? `+${item.legDistanceKm.toLocaleString()}km`
                        : "START"}
                    </div>
                    {item.cumulativeDistanceKm > 0 ? (
                      <div className="text-[9px] text-f1-text-muted">
                        {isKo ? "누적" : "Σ"}{" "}
                        {item.cumulativeDistanceKm.toLocaleString()}km
                      </div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
