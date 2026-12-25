"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { env } from "@/config/env";
import { cn } from "@/lib/utils/cn";
import {
  getCircuitGeoPolyline,
  type CircuitGeoPolyline,
} from "../constants/circuitGeoPolylines";
import type { Circuit } from "../types/circuit";

type MappedCircuit = Circuit & { latitude: number; longitude: number };

interface InteractiveCircuitMapProps {
  circuits: MappedCircuit[];
  activeCircuit: MappedCircuit;
  mapType: "k" | "m";
  locale: string;
  onSelectCircuit: (circuitId: string) => void;
}

interface GoogleLatLngLiteral {
  lat: number;
  lng: number;
}

interface GoogleLatLngBoundsInstance {
  extend: (pos: GoogleLatLngLiteral) => void;
}

interface GoogleMapInstance {
  panTo: (pos: GoogleLatLngLiteral) => void;
  setZoom: (zoom: number) => void;
  setMapTypeId: (type: "hybrid" | "roadmap") => void;
  fitBounds?: (bounds: GoogleLatLngBoundsInstance, padding?: number) => void;
}

interface GoogleMarkerInstance {
  setMap: (map: GoogleMapInstance | null) => void;
}

interface GooglePolylineInstance {
  setMap: (map: GoogleMapInstance | null) => void;
  set: (key: string, value: unknown) => void;
}

interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    opts: {
      center: GoogleLatLngLiteral;
      zoom: number;
      mapTypeId: "hybrid" | "roadmap";
      gestureHandling: "greedy";
      scrollwheel: boolean;
      mapTypeControl: boolean;
      streetViewControl: boolean;
      fullscreenControl: boolean;
    }
  ) => GoogleMapInstance;
  Marker: new (opts: {
    position: GoogleLatLngLiteral;
    map: GoogleMapInstance;
    title?: string;
    icon?: {
      url: string;
      scaledSize?: unknown;
      anchor?: unknown;
    };
  }) => GoogleMarkerInstance;
  Polyline: new (opts: {
    path: GoogleLatLngLiteral[];
    geodesic?: boolean;
    strokeColor: string;
    strokeOpacity: number;
    strokeWeight: number;
    zIndex?: number;
    icons?: Array<{
      icon: {
        path: number | string;
        scale?: number;
        fillColor?: string;
        fillOpacity?: number;
        strokeColor?: string;
        strokeWeight?: number;
      };
      offset?: string;
      repeat?: string;
    }>;
    map: GoogleMapInstance;
  }) => GooglePolylineInstance;
  LatLngBounds: new () => GoogleLatLngBoundsInstance;
  Size?: new (w: number, h: number) => unknown;
  Point?: new (x: number, y: number) => unknown;
}

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace };
  }
}

let googleMapsPromise: Promise<GoogleMapsNamespace> | null = null;

function loadGoogleMapsSdk(
  apiKey: string,
  locale: string
): Promise<GoogleMapsNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser required"));
  }
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(locale)}`;
    script.async = true;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps API failed to initialize."));
    };
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error("Failed to load Google Maps API."));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

/** Standard Google / Web Mercator pixel coordinate at integer zoom level */
function latLngToWorldPx(
  lat: number,
  lng: number,
  zoom: number
): [number, number] {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return [x, y];
}

interface TrackArrowPoint {
  x: number;
  y: number;
  angleDeg: number;
}

interface EmbedTrackOverlay {
  pathD: string;
  startX: number;
  startY: number;
  startAngleDeg: number;
  arrows: TrackArrowPoint[];
}

function buildEmbedTrackOverlay(
  poly: CircuitGeoPolyline | null
): EmbedTrackOverlay | null {
  if (!poly || poly.coords.length < 3) return null;
  const [cx, cy] = latLngToWorldPx(poly.centerLat, poly.centerLng, poly.zoom);
  const pts = poly.coords.map(([lat, lng]) => {
    const [x, y] = latLngToWorldPx(lat, lng, poly.zoom);
    return [Number((x - cx).toFixed(1)), Number((y - cy).toFixed(1))] as const;
  });

  // Closed loop points for cumulative distance sampling
  const closed = [...pts, pts[0]];
  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < closed.length - 1; i++) {
    const len = Math.hypot(
      closed[i + 1][0] - closed[i][0],
      closed[i + 1][1] - closed[i][1]
    );
    segLengths.push(len);
    totalLen += len;
  }

  // Find first segment with non-zero length for start/finish orientation
  let startAngleDeg = 0;
  for (let i = 0; i < closed.length - 1; i++) {
    if (segLengths[i] > 1) {
      startAngleDeg = Number(
        (
          (Math.atan2(
            closed[i + 1][1] - closed[i][1],
            closed[i + 1][0] - closed[i][0]
          ) *
            180) /
          Math.PI
        ).toFixed(1)
      );
      break;
    }
  }

  // Sample 5 directional arrows evenly along the closed circuit
  const arrowFractions = [0.06, 0.25, 0.46, 0.68, 0.87];
  const arrows: TrackArrowPoint[] = [];

  if (totalLen > 20) {
    for (const frac of arrowFractions) {
      const targetDist = totalLen * frac;
      let acc = 0;
      for (let i = 0; i < segLengths.length; i++) {
        const segLen = segLengths[i];
        if (acc + segLen >= targetDist && segLen > 0.5) {
          const t = (targetDist - acc) / segLen;
          const x = closed[i][0] + (closed[i + 1][0] - closed[i][0]) * t;
          const y = closed[i][1] + (closed[i + 1][1] - closed[i][1]) * t;
          const angleDeg =
            (Math.atan2(
              closed[i + 1][1] - closed[i][1],
              closed[i + 1][0] - closed[i][0]
            ) *
              180) /
            Math.PI;
          arrows.push({
            x: Number(x.toFixed(1)),
            y: Number(y.toFixed(1)),
            angleDeg: Number(angleDeg.toFixed(1)),
          });
          break;
        }
        acc += segLen;
      }
    }
  }

  const pathD =
    pts
      .map(([dx, dy], idx) => `${idx === 0 ? "M" : "L"}${dx} ${dy}`)
      .join(" ") + " Z";

  return {
    pathD,
    startX: pts[0][0],
    startY: pts[0][1],
    startAngleDeg,
    arrows,
  };
}

function buildCheckeredStartDataUrl(angleDeg: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="-16 -16 32 32"><g transform="rotate(${angleDeg})"><rect x="-4" y="-11" width="8" height="22" rx="1.5" fill="#0B0B10" stroke="#FFFFFF" stroke-width="1.4"/><rect x="-3" y="-10" width="3" height="3.3" fill="#FFFFFF"/><rect x="0" y="-6.7" width="3" height="3.3" fill="#FFFFFF"/><rect x="-3" y="-3.4" width="3" height="3.4" fill="#FFFFFF"/><rect x="0" y="0" width="3" height="3.4" fill="#FFFFFF"/><rect x="-3" y="3.4" width="3" height="3.3" fill="#FFFFFF"/><rect x="0" y="6.7" width="3" height="3.3" fill="#FFFFFF"/></g></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function InteractiveCircuitMap({
  activeCircuit,
  mapType,
  locale,
}: InteractiveCircuitMapProps) {
  const apiKey = env.googleMapsApiKey;
  const isKo = locale === "ko";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<GoogleMapInstance | null>(null);
  const startMarkerRef = useRef<GoogleMarkerInstance | null>(null);
  const polylinesRef = useRef<GooglePolylineInstance[]>([]);

  const [engine, setEngine] = useState<"loading" | "google" | "embed">(
    apiKey ? "loading" : "embed"
  );
  const [showTrackLine, setShowTrackLine] = useState(true);
  const [embedResetTick, setEmbedResetTick] = useState(0);
  const [googleFitTick, setGoogleFitTick] = useState(0);

  const geoPoly = useMemo(
    () => getCircuitGeoPolyline(activeCircuit.id),
    [activeCircuit.id]
  );

  const embedOverlay = useMemo(
    () => buildEmbedTrackOverlay(geoPoly),
    [geoPoly]
  );

  // Load official Google Maps JS API with gestureHandling: "greedy" when API key is configured
  useEffect(() => {
    if (!apiKey) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    async function initGoogleMap() {
      if (!container) return;
      try {
        const gmaps = await loadGoogleMapsSdk(apiKey, locale);
        if (cancelled) return;

        const map = new gmaps.Map(container, {
          center: {
            lat: geoPoly?.centerLat ?? activeCircuit.latitude,
            lng: geoPoly?.centerLng ?? activeCircuit.longitude,
          },
          zoom: geoPoly?.zoom ?? 15,
          mapTypeId: mapType === "k" ? "hybrid" : "roadmap",
          gestureHandling: "greedy",
          scrollwheel: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        googleMapRef.current = map;
        setEngine("google");
      } catch {
        if (!cancelled) setEngine("embed");
      }
    }

    void initGoogleMap();

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      startMarkerRef.current?.setMap(null);
      startMarkerRef.current = null;
      googleMapRef.current = null;
    };
    // Initialize once per API key / locale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, locale]);

  useEffect(() => {
    if (engine === "google" && googleMapRef.current) {
      googleMapRef.current.setMapTypeId(mapType === "k" ? "hybrid" : "roadmap");
    }
  }, [engine, mapType]);

  // Draw native geo-locked Google Maps Polyline with directional arrows + checkered start/finish strip (no pin!)
  useEffect(() => {
    if (engine !== "google" || !googleMapRef.current || !window.google?.maps) {
      return;
    }

    const gmaps = window.google.maps;
    const map = googleMapRef.current;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    startMarkerRef.current?.setMap(null);
    startMarkerRef.current = null;

    let rafId: number | null = null;

    if (geoPoly && geoPoly.coords.length >= 3) {
      const path = [
        ...geoPoly.coords.map(([lat, lng]) => ({ lat, lng })),
        { lat: geoPoly.coords[0][0], lng: geoPoly.coords[0][1] },
      ];

      if (showTrackLine) {
        const casing = new gmaps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#0B0B10",
          strokeOpacity: 0.85,
          strokeWeight: 7.5,
          zIndex: 10,
          map,
        });
        const arrowIcon = {
          // Google Maps SymbolPath.FORWARD_CLOSED_ARROW === 1
          path: 1,
          scale: 3.1,
          fillColor: "#FFFFFF",
          fillOpacity: 1,
          strokeColor: "#0B0B10",
          strokeWeight: 1.5,
        };
        const buildArrowIcons = (shiftPct: number) =>
          [0, 20, 40, 60, 80].map((base) => ({
            icon: arrowIcon,
            offset: `${((base + shiftPct) % 100).toFixed(2)}%`,
          }));

        const racingLine = new gmaps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#E10600",
          strokeOpacity: 1,
          strokeWeight: 4,
          zIndex: 11,
          icons: buildArrowIcons(0),
          map,
        });
        polylinesRef.current = [casing, racingLine];

        // Smoothly glide the 5 geo-locked directional arrows along the Google Maps polyline
        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        if (!reducedMotion) {
          const lapDurationMs = 12_000;
          let lastFrameTs = 0;
          const step = (ts: number) => {
            if (ts - lastFrameTs >= 33) {
              lastFrameTs = ts;
              const pct = ((ts % lapDurationMs) / lapDurationMs) * 100;
              racingLine.set("icons", buildArrowIcons(pct));
            }
            rafId = window.requestAnimationFrame(step);
          };
          rafId = window.requestAnimationFrame(step);
        }

        // Distinct Checkered Start/Finish Strip (instead of a map pin)
        const angle = embedOverlay?.startAngleDeg ?? 0;
        startMarkerRef.current = new gmaps.Marker({
          position: path[0],
          map,
          title: `${activeCircuit.name} Start/Finish`,
          icon: {
            url: buildCheckeredStartDataUrl(angle),
            ...(gmaps.Size ? { scaledSize: new gmaps.Size(28, 28) } : {}),
            ...(gmaps.Point ? { anchor: new gmaps.Point(14, 14) } : {}),
          },
        });
      }

      if (map.fitBounds) {
        const bounds = new gmaps.LatLngBounds();
        path.forEach((pt) => bounds.extend(pt));
        map.fitBounds(bounds, 48);
      } else {
        map.panTo({ lat: geoPoly.centerLat, lng: geoPoly.centerLng });
        map.setZoom(geoPoly.zoom);
      }
    } else {
      map.panTo({
        lat: activeCircuit.latitude,
        lng: activeCircuit.longitude,
      });
      map.setZoom(15);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [engine, activeCircuit, geoPoly, embedOverlay, showTrackLine, googleFitTick]);

  if (!apiKey || engine === "embed") {
    const centerLat = geoPoly?.centerLat ?? activeCircuit.latitude;
    const centerLng = geoPoly?.centerLng ?? activeCircuit.longitude;
    const zoom = geoPoly?.zoom ?? 15;
    // Omit `q=` so Google Maps renders cleanly WITHOUT a red pin marker
    const googleEmbedUrl = `https://maps.google.com/maps?ll=${centerLat},${centerLng}&hl=${locale}&z=${zoom}&t=${mapType}&output=embed`;

    return (
      <div className="relative h-full min-h-[360px] w-full overflow-hidden sm:min-h-[440px]">
        <iframe
          key={`${activeCircuit.id}-${mapType}-${locale}-${embedResetTick}`}
          src={googleEmbedUrl}
          title={`${activeCircuit.name} — Google Maps`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full min-h-[360px] w-full border-0 sm:min-h-[440px]"
        />

        {/* Real Web Mercator GPS Circuit Track Line + Checkered Start/Finish + Direction Arrows */}
        {showTrackLine && embedOverlay ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            viewBox="-380 -380 760 760"
            fill="none"
          >
            {/* Dark contrast casing */}
            <path
              d={embedOverlay.pathD}
              stroke="#0B0B10"
              strokeOpacity="0.85"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Vivid F1 Red Circuit Line */}
            <path
              d={embedOverlay.pathD}
              stroke="#E10600"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Flowing Directional Arrows gliding continuously along the circuit */}
            {[0, 1, 2, 3, 4].map((idx) => (
              <g key={idx}>
                <path
                  d="M-5.5 -4.5 L6 0 L-5.5 4.5 L-2.4 0 Z"
                  fill="#FFFFFF"
                  stroke="#0B0B10"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <animateMotion
                  dur="12s"
                  begin={`${-(idx * 2.4).toFixed(1)}s`}
                  repeatCount="indefinite"
                  rotate="auto"
                  path={embedOverlay.pathD}
                />
              </g>
            ))}

            {/* Distinct Checkered Flag Pattern Start/Finish Strip (NO pin!) */}
            <g
              transform={`translate(${embedOverlay.startX}, ${embedOverlay.startY}) rotate(${embedOverlay.startAngleDeg})`}
            >
              <rect
                x="-4"
                y="-11"
                width="8"
                height="22"
                rx="1.5"
                fill="#0B0B10"
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
              <rect x="-3" y="-10" width="3" height="3.3" fill="#FFFFFF" />
              <rect x="0" y="-6.7" width="3" height="3.3" fill="#FFFFFF" />
              <rect x="-3" y="-3.4" width="3" height="3.4" fill="#FFFFFF" />
              <rect x="0" y="0" width="3" height="3.4" fill="#FFFFFF" />
              <rect x="-3" y="3.4" width="3" height="3.3" fill="#FFFFFF" />
              <rect x="0" y="6.7" width="3" height="3.3" fill="#FFFFFF" />
            </g>
          </svg>
        ) : null}

        {/* Map Track Line Controls */}
        {embedOverlay ? (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTrackLine((prev) => !prev)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-[11px] font-bold tracking-wide uppercase shadow-md transition-colors",
                showTrackLine
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-f1-red"
              )}
            >
              {showTrackLine
                ? isKo
                  ? "트랙 선 ON"
                  : "Track Line ON"
                : isKo
                  ? "트랙 선 OFF"
                  : "Track Line OFF"}
            </button>
            {showTrackLine ? (
              <button
                type="button"
                onClick={() => setEmbedResetTick((n) => n + 1)}
                title={
                  isKo
                    ? "지도 위치·트랙 선 재정렬"
                    : "Re-center map & track line"
                }
                className="cursor-pointer rounded-md border border-f1-border bg-f1-surface/95 px-2.5 py-1.5 font-mono text-[11px] font-bold text-f1-text shadow-md transition-colors hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "재정렬 ↻" : "Sync ↻"}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="relative isolate z-0 h-full min-h-[360px] w-full sm:min-h-[440px]">
      <div
        ref={containerRef}
        className="h-full min-h-[360px] w-full sm:min-h-[440px]"
      />
      {geoPoly ? (
        <div className="absolute top-3 right-14 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTrackLine((prev) => !prev)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1.5 font-display text-[11px] font-bold tracking-wide uppercase shadow-md transition-colors",
              showTrackLine
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-f1-red"
            )}
          >
            {showTrackLine
              ? isKo
                ? "트랙 선 ON"
                : "Track Line ON"
              : isKo
                ? "트랙 선 OFF"
                : "Track Line OFF"}
          </button>
          <button
            type="button"
            onClick={() => setGoogleFitTick((n) => n + 1)}
            title={isKo ? "서킷 전체 보기" : "Fit full circuit"}
            className="cursor-pointer rounded-md border border-f1-border bg-f1-surface/95 px-2.5 py-1.5 font-mono text-[11px] font-bold text-f1-text shadow-md transition-colors hover:border-f1-red hover:text-f1-red"
          >
            {isKo ? "재정렬 ↻" : "Fit ↻"}
          </button>
        </div>
      ) : null}
      {engine === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-f1-carbon-deep/80 font-mono text-xs text-zinc-300">
          {isKo ? "구글 지도 불러오는 중..." : "Loading Google Maps..."}
        </div>
      ) : null}
    </div>
  );
}
