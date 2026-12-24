"use client";

import { useState } from "react";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import type { Circuit } from "../types/circuit";
import {
  CircuitTrackVisualizer,
  type TrackRenderMode,
} from "./CircuitTrackVisualizer";
import { InteractiveCircuitMap } from "./InteractiveCircuitMap";

interface CircuitWorldMapProps {
  circuits: Circuit[];
  selectedCircuitId: string | null;
  onSelectCircuit: (id: string) => void;
  trackMode?: TrackRenderMode;
  onChangeTrackMode?: (mode: TrackRenderMode) => void;
}

/**
 * Equirectangular projection onto a 1000 x 480 viewport covering lat [80, -58], lon [-180, 180].
 */
function project(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((80 - lat) / 138) * 480;
  return { x, y };
}

function toPolygonPath(coords: [number, number][]): string {
  return (
    coords
      .map(([lon, lat], idx) => {
        const { x, y } = project(lat, lon);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

function formatCoord(value: number, pos: string, neg: string): string {
  const dir = value >= 0 ? pos : neg;
  return `${Math.abs(value).toFixed(4)}° ${dir}`;
}

/**
 * Clean simplified landmass polygons in [lon, lat] order so projected GPS pins align accurately.
 */
const CONTINENT_POLYGONS: [number, number][][] = [
  // North America
  [
    [-166, 65], [-142, 70], [-115, 69], [-92, 63], [-78, 61], [-64, 58],
    [-55, 51], [-66, 44], [-75, 36], [-81, 25], [-84, 30], [-97, 26],
    [-97, 19], [-88, 16], [-79, 9], [-84, 10], [-95, 16], [-105, 20],
    [-112, 27], [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-152, 60],
    [-162, 56],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-20, 78], [-45, 81], [-60, 76], [-54, 67],
  ],
  // South America
  [
    [-79, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14],
    [-41, -22], [-48, -26], [-54, -35], [-64, -41], [-68, -54], [-74, -52],
    [-72, -36], [-71, -18], [-81, -5], [-78, 2],
  ],
  // Europe Mainland
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [15, 69], [30, 70], [42, 66], [42, 52], [38, 46], [28, 41],
    [23, 37], [18, 40], [16, 38], [12, 42], [9, 44], [5, 43], [0, 39], [-5, 36],
  ],
  // Great Britain & Ireland
  [
    [-6, 50], [1.5, 51], [1.5, 53], [-1, 55], [-3, 58.5], [-6, 57], [-5, 53],
  ],
  [
    [-10, 51.5], [-6.2, 52], [-6, 55], [-9.5, 54.5],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 35], [10, 37], [15, 32], [25, 32], [33, 31],
    [43, 12], [51, 11], [41, -2], [40, -15], [35, -25], [27, -33], [18, -34],
    [14, -22], [12, -6], [9, 4], [-5, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [47, -15], [44, -20],
  ],
  // Asia Mainland & Middle East
  [
    [27, 41], [40, 42], [48, 46], [56, 52], [65, 68], [105, 74], [140, 72],
    [172, 65], [160, 56], [142, 53], [135, 43], [129, 35], [122, 39],
    [121, 31], [114, 22], [108, 16], [104, 2], [98, 16], [88, 22],
    [77, 8], [72, 21], [62, 25], [56, 26], [51, 25], [59, 22], [44, 13],
    [35, 29], [36, 36],
  ],
  // Japan (Honshu / Kyushu / Hokkaido)
  [
    [130, 31], [133, 33], [137, 34.5], [141, 36], [141.5, 41], [145, 43.5],
    [141, 45], [139.5, 40], [136, 37], [131, 34],
  ],
  // Indonesia / SE Asia Islands
  [
    [95, 5], [105, -6], [115, -8], [117, 1], [108, 2], [101, 0],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [143, -11], [153, -27],
    [150, -37], [141, -38.5], [131, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [174, -41], [178, -37], [174, -35], [171, -42],
  ],
];

const LANDMASS_PATHS = CONTINENT_POLYGONS.map(toPolygonPath);

const VIEWBOX_BY_REGION = {
  global: "0 0 1000 480",
  europe: "445 62 155 96",
} as const;

export function CircuitWorldMap({
  circuits,
  selectedCircuitId,
  onSelectCircuit,
  trackMode = "gps",
  onChangeTrackMode,
}: CircuitWorldMapProps) {
  const { t, locale } = useI18n();
  const isKo = locale === "ko";
  const [viewMode, setViewMode] = useState<"google" | "global" | "europe">(
    "google"
  );
  const [googleMapType, setGoogleMapType] = useState<"k" | "m">("k");

  const mappedCircuits = circuits.filter(
    (c): c is Circuit & { latitude: number; longitude: number } =>
      typeof c.latitude === "number" && typeof c.longitude === "number"
  );

  const activeCircuit =
    mappedCircuits.find((c) => c.id === selectedCircuitId) ?? mappedCircuits[0];

  if (mappedCircuits.length === 0 || !activeCircuit) return null;

  const isEuropeZoom = viewMode === "europe";
  const pinRadius = isEuropeZoom ? 2.4 : 6;
  const ringRadius = isEuropeZoom ? 5.2 : 12;
  const labelSize = isEuropeZoom ? 4.4 : 11;

  const raceDistance = (activeCircuit.lengthKm * activeCircuit.laps).toFixed(1);

  return (
    <Card variant="red" className="mb-8 overflow-hidden p-5 sm:p-6">
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-f1-border pb-4">
        <div>
          <div className="font-display text-xs font-bold tracking-[0.14em] text-f1-red uppercase">
            {t.circuits.mapEyebrow}
          </div>
          <h2 className="mt-0.5 font-display text-xl font-black text-f1-text">
            {t.circuits.mapTitle}
          </h2>
          <p className="mt-0.5 text-xs text-f1-text-secondary">
            {t.circuits.selectPinHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === "google" ? (
            <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
              <button
                type="button"
                onClick={() => setGoogleMapType("k")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1.5 transition-colors",
                  googleMapType === "k"
                    ? "bg-f1-carbon text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.circuits.mapTypeSatellite}
              </button>
              <button
                type="button"
                onClick={() => setGoogleMapType("m")}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1.5 transition-colors",
                  googleMapType === "m"
                    ? "bg-f1-carbon text-white"
                    : "text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {t.circuits.mapTypeStandard}
              </button>
            </div>
          ) : null}

          <div className="inline-flex rounded-lg border border-f1-border bg-f1-bg-alt p-1 font-display text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode("google")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                viewMode === "google"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.circuits.viewGoogleMaps}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("global")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                viewMode === "global"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.circuits.viewGlobal}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("europe")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                viewMode === "europe"
                  ? "bg-f1-red text-white"
                  : "text-f1-text-secondary hover:text-f1-text"
              )}
            >
              {t.circuits.viewEurope}
            </button>
          </div>
        </div>
      </div>

      {/* Map + Selected Circuit Telemetry Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative min-h-[360px] overflow-hidden rounded-xl border border-f1-border bg-f1-carbon-deep sm:min-h-[440px] lg:col-span-8">
          {viewMode === "google" ? (
            <InteractiveCircuitMap
              circuits={mappedCircuits}
              activeCircuit={activeCircuit}
              mapType={googleMapType}
              locale={locale}
              onSelectCircuit={onSelectCircuit}
            />
          ) : (
            <svg
              viewBox={VIEWBOX_BY_REGION[viewMode]}
              className="h-auto w-full select-none transition-all duration-300"
              role="img"
              aria-label={t.circuits.mapTitle}
            >
            {/* Telemetry Lat/Lon Graticule */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth={isEuropeZoom ? 0.35 : 0.8}>
              {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
                <line key={`lon-${x}`} x1={x} y1={0} x2={x} y2={480} />
              ))}
              {[80, 160, 240, 320, 400].map((y) => (
                <line key={`lat-${y}`} x1={0} y1={y} x2={1000} y2={y} />
              ))}
            </g>

            {/* Equator Accent Line */}
            <line
              x1={0}
              y1={project(0, 0).y}
              x2={1000}
              y2={project(0, 0).y}
              stroke="rgba(225,6,0,0.22)"
              strokeDasharray={isEuropeZoom ? "2 2" : "4 4"}
              strokeWidth={isEuropeZoom ? 0.4 : 1}
            />

            {/* World Landmass Silhouettes */}
            <g>
              {LANDMASS_PATHS.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="#232333"
                  stroke="#38384F"
                  strokeWidth={isEuropeZoom ? 0.45 : 1}
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Interactive Circuit Pins */}
            {mappedCircuits.map((circuit) => {
              const { x, y } = project(circuit.latitude, circuit.longitude);
              const isSelected = circuit.id === activeCircuit.id;

              return (
                <g
                  key={circuit.id}
                  onClick={() => onSelectCircuit(circuit.id)}
                  className="cursor-pointer"
                >
                  {isSelected ? (
                    <circle
                      cx={x}
                      cy={y}
                      r={ringRadius}
                      fill="rgba(225, 6, 0, 0.25)"
                      stroke="#E10600"
                      strokeWidth={isEuropeZoom ? 0.6 : 1.5}
                    />
                  ) : null}

                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? pinRadius * 1.2 : pinRadius}
                    fill={isSelected ? "#E10600" : "#FFFFFF"}
                    stroke={isSelected ? "#FFFFFF" : "#E10600"}
                    strokeWidth={isEuropeZoom ? 0.7 : 2}
                  />

                  <text
                    x={x + (isEuropeZoom ? 3.8 : 9)}
                    y={y + (isEuropeZoom ? 1.5 : 4)}
                    fontSize={labelSize}
                    fontWeight={isSelected ? "800" : "600"}
                    fill={isSelected ? "#FFFFFF" : "#B8B8C8"}
                    style={{ pointerEvents: "none" }}
                  >
                    {circuit.city}
                  </text>
                </g>
              );
            })}
          </svg>
          )}
        </div>

        {/* Selected Circuit Pit-Wall Detail Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-f1-border bg-f1-bg-alt p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold tracking-[0.14em] text-f1-red uppercase">
                {activeCircuit.country}
              </span>
              <span className="rounded bg-f1-chip px-2 py-0.5 font-mono text-[11px] font-semibold text-f1-text-secondary">
                {activeCircuit.city}
              </span>
            </div>

            <h3 className="mt-1.5 font-display text-xl font-black text-f1-text">
              {activeCircuit.name}
            </h3>

            {/* 3-Mode Interactive Track Graphic */}
            <div className="mt-4 space-y-2">
              {onChangeTrackMode ? (
                <div className="grid grid-cols-3 gap-1 rounded-md border border-f1-border bg-f1-surface p-0.5 font-mono text-[10px] font-bold uppercase">
                  {(
                    [
                      { id: "gps", label: isKo ? "GPS 중계" : "GPS" },
                      { id: "isometric", label: isKo ? "3D" : "3D ISO" },
                      { id: "openf1", label: isKo ? "OpenF1" : "OPENF1" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeTrackMode(item.id)}
                      className={cn(
                        "cursor-pointer rounded py-1 transition-colors",
                        trackMode === item.id
                          ? "bg-f1-red text-white"
                          : "text-f1-text-secondary hover:text-f1-text"
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}

              <CircuitTrackVisualizer
                circuitId={activeCircuit.id}
                mode={trackMode}
                size="detail"
                animateCar
              />
            </div>

            {/* Specs */}
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-f1-border pt-3.5 text-xs">
              <div>
                <dt className="text-[11px] text-f1-text-muted">
                  {t.circuits.length}
                </dt>
                <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                  {activeCircuit.lengthKm.toFixed(3)} km
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-f1-text-muted">
                  {t.circuits.laps}
                </dt>
                <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                  {activeCircuit.laps}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-f1-text-muted">
                  {t.circuits.raceDistance}
                </dt>
                <dd className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                  {raceDistance} km
                </dd>
              </div>
            </dl>

            <div className="mt-3.5 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs">
              <span className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                {t.circuits.coordinates}
              </span>
              <div className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                {formatCoord(activeCircuit.latitude, "N", "S")} ·{" "}
                {formatCoord(activeCircuit.longitude, "E", "W")}
              </div>
            </div>

            {activeCircuit.lapRecord ? (
              <div className="mt-2.5 rounded-md border border-f1-border bg-f1-surface px-3 py-2 text-xs">
                <span className="font-display text-[11px] font-bold tracking-wider text-f1-text-muted uppercase">
                  {t.circuits.lapRecord}
                </span>
                <div className="mt-0.5 font-mono font-bold text-f1-text tabular-nums">
                  {activeCircuit.lapRecord}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
