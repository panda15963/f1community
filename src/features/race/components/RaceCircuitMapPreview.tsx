"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { env } from "@/config/env";
import { getCircuitGeoPolyline } from "@/features/circuit/constants/circuitGeoPolylines";
import {
  buildCheckeredStartDataUrl,
  buildCircuitLogoMarkerDataUrl,
  buildCircuitSectorGeometry,
  buildCornerBadgeDataUrl,
  buildDrsBadgeDataUrl,
  buildEmbedTrackGeometry,
  buildSectorBadgeDataUrl,
  getCircuitIdentityMeta,
  SECTOR_COLORS,
  type GeoLatLng,
} from "@/features/circuit/constants/circuitMapMeta";
import {
  getCircuitTrackSpec,
  hasCircuitTrackSpec,
} from "@/features/circuit/constants/trackPaths";
import type { Circuit } from "@/features/circuit/types/circuit";
import {
  loadGoogleMapsJsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsMapInstance,
  type GoogleMapsMarkerInstance,
  type GoogleMapsPolylineInstance,
} from "@/lib/maps/googleMapsLoader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { resolveRaceCoordinates } from "../data/historicCircuitCoords";
import type { Race } from "../types/race";

type SectorKey = "s1" | "s2" | "s3";

interface RaceCircuitMapPreviewProps {
  race: Race;
  circuit?: Circuit | null;
  variant?: "compact" | "detailed";
  heightClass?: string;
  className?: string;
}

function computeStartAngleDeg(path: GeoLatLng[], centerLat: number): number {
  if (path.length < 2) return 0;
  const cosLat = Math.max(0.1, Math.cos((centerLat * Math.PI) / 180));
  const dx = (path[1].lng - path[0].lng) * cosLat;
  const dy = -(path[1].lat - path[0].lat);
  return Number(((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1));
}

function CircuitMiniLogoBadge({
  circuitId,
  code,
  accentColor,
}: {
  circuitId: string;
  code: string;
  accentColor: string;
}) {
  const spec = hasCircuitTrackSpec(circuitId)
    ? getCircuitTrackSpec(circuitId)
    : null;

  return (
    <div
      className="flex shrink-0 items-center gap-2 rounded-lg border bg-black/55 px-2 py-1"
      style={{ borderColor: `${accentColor}80` }}
    >
      {spec ? (
        <svg
          viewBox="-14 -14 248 158"
          className="h-6 w-10 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={spec.d}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={spec.d}
            pathLength={100}
            stroke={SECTOR_COLORS.s1}
            strokeWidth="6.5"
            strokeDasharray="33.5 100"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={spec.d}
            pathLength={100}
            stroke={SECTOR_COLORS.s2}
            strokeWidth="6.5"
            strokeDasharray="33.5 100"
            strokeDashoffset="-33.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={spec.d}
            pathLength={100}
            stroke={SECTOR_COLORS.s3}
            strokeWidth="6.5"
            strokeDasharray="34 100"
            strokeDashoffset="-66.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={spec.startX}
            cy={spec.startY}
            r="7.5"
            fill="#FFFFFF"
            stroke="#0B0B10"
            strokeWidth="3.5"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            rx="5"
            fill="#0B0B10"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
          <rect x="10" y="10" width="4" height="4" fill="#FFFFFF" />
          <rect x="14" y="6" width="4" height="4" fill="#FFFFFF" />
          <rect x="6" y="14" width="4" height="4" fill="#FFFFFF" />
          <rect x="14" y="14" width="4" height="4" fill="#FFFFFF" />
        </svg>
      )}
      <div className="flex flex-col leading-none">
        <span className="font-mono text-[10px] font-black tracking-wider text-white">
          {code}
        </span>
        <span
          className="mt-0.5 h-0.5 w-6 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
      </div>
    </div>
  );
}

export function RaceCircuitMapPreview({
  race,
  circuit = null,
  variant = "compact",
  heightClass = "h-72",
  className,
}: RaceCircuitMapPreviewProps) {
  const apiKey = env.googleMapsApiKey;
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const isDetailed = variant === "detailed";

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<GoogleMapsMapInstance | null>(null);
  const polylinesRef = useRef<GoogleMapsPolylineInstance[]>([]);
  const markersRef = useRef<GoogleMapsMarkerInstance[]>([]);
  const lastFittedKeyRef = useRef<string | null>(null);

  const [mapType, setMapType] = useState<"hybrid" | "roadmap">("hybrid");
  const [engine, setEngine] = useState<"loading" | "google" | "embed">(
    apiKey ? "loading" : "embed"
  );
  const [showTrackLine, setShowTrackLine] = useState(true);
  const [showDrsCorners, setShowDrsCorners] = useState(isDetailed);
  const [focusedSectorState, setFocusedSectorState] = useState<{
    raceId: string;
    sector: SectorKey;
  } | null>(null);
  const [fitTick, setFitTick] = useState(0);
  const [embedResetTick, setEmbedResetTick] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  // Track container resizes in mobile app WebViews so fitBounds re-centers after layout settles
  useEffect(() => {
    const el = containerRef.current;
    const syncCompact = () => {
      if (typeof window !== "undefined") {
        setIsCompactViewport(window.innerWidth < 640);
      }
    };
    syncCompact();

    let resizeTimer: number | null = null;
    let lastW = el?.clientWidth ?? 0;
    let lastH = el?.clientHeight ?? 0;

    const handleResize = () => {
      syncCompact();
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (Math.abs(w - lastW) > 16 || Math.abs(h - lastH) > 16) {
        lastW = w;
        lastH = h;
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          setFitTick((n) => n + 1);
        }, 180);
      }
    };

    const observer =
      el && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    if (el && observer) observer.observe(el);
    window.addEventListener("resize", handleResize);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    };
  }, [engine]);

  const focusedSector: SectorKey | null =
    focusedSectorState?.raceId === race.id ? focusedSectorState.sector : null;

  const geoPoly = useMemo(
    () => getCircuitGeoPolyline(race.circuitId),
    [race.circuitId]
  );
  const trackSpec = useMemo(
    () =>
      hasCircuitTrackSpec(race.circuitId)
        ? getCircuitTrackSpec(race.circuitId)
        : null,
    [race.circuitId]
  );
  const identity = useMemo(
    () =>
      getCircuitIdentityMeta(race.circuitId, race.country, race.circuitName),
    [race.circuitId, race.country, race.circuitName]
  );

  const fallbackCoords = useMemo(() => resolveRaceCoordinates(race), [race]);

  const centerLat = geoPoly?.centerLat ?? fallbackCoords.lat;
  const centerLng = geoPoly?.centerLng ?? fallbackCoords.lng;
  const defaultZoom = geoPoly?.zoom ?? 14;

  const closedPath = useMemo<GeoLatLng[]>(() => {
    if (!geoPoly || geoPoly.coords.length < 3) return [];
    return [
      ...geoPoly.coords.map(([lat, lng]) => ({ lat, lng })),
      { lat: geoPoly.coords[0][0], lng: geoPoly.coords[0][1] },
    ];
  }, [geoPoly]);

  const sectorGeo = useMemo(() => {
    if (!geoPoly || closedPath.length < 4) return null;
    return buildCircuitSectorGeometry(
      race.circuitId,
      closedPath,
      geoPoly.centerLat
    );
  }, [race.circuitId, closedPath, geoPoly]);

  const embedGeo = useMemo(
    () => buildEmbedTrackGeometry(geoPoly, sectorGeo),
    [geoPoly, sectorGeo]
  );

  // 1. Initialize Google Maps JS API once per API key / locale
  useEffect(() => {
    if (!apiKey) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const unsubscribeAuth = subscribeGoogleMapsAuthFailure(() => {
      if (!cancelled) setEngine("embed");
    });

    void loadGoogleMapsJsApi(apiKey, locale)
      .then((gmaps) => {
        if (cancelled || !container) return;
        const map = new gmaps.Map(container, {
          center: { lat: centerLat, lng: centerLng },
          zoom: defaultZoom,
          mapTypeId: mapType,
          backgroundColor: "#0B0B10",
          gestureHandling: "greedy",
          scrollwheel: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        mapRef.current = map;
        lastFittedKeyRef.current = null;
        setEngine("google");
      })
      .catch(() => {
        if (!cancelled) setEngine("embed");
      });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      mapRef.current = null;
    };
    // Initialize map instance per API key / locale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, locale]);

  // 2. Sync map type
  useEffect(() => {
    if (engine === "google" && mapRef.current) {
      mapRef.current.setMapTypeId(mapType);
    }
  }, [engine, mapType]);

  // 3. Draw S1/S2/S3 sectors + DRS zones + corner pins + gliding arrows + checkered start + circuit logo
  useEffect(() => {
    if (engine !== "google" || !mapRef.current || !window.google?.maps) {
      return;
    }

    const gmaps = window.google.maps;
    const map = mapRef.current;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    let rafId: number | null = null;
    const fitKey = `${race.id}:${focusedSector ?? "all"}:${fitTick}`;
    const shouldFitCamera = lastFittedKeyRef.current !== fitKey;

    if (geoPoly && sectorGeo && closedPath.length >= 4) {
      if (showTrackLine) {
        const nextPolylines: GoogleMapsPolylineInstance[] = [];
        const nextMarkers: GoogleMapsMarkerInstance[] = [];

        nextPolylines.push(
          new gmaps.Polyline({
            path: closedPath,
            geodesic: true,
            strokeColor: "#0B0B10",
            strokeOpacity: focusedSector ? 0.55 : 0.88,
            strokeWeight: isDetailed ? 8.2 : 7.5,
            zIndex: 10,
            map,
          })
        );

        const sectorEntries: Array<{
          key: SectorKey;
          path: GeoLatLng[];
          color: string;
        }> = [
          { key: "s1", path: sectorGeo.s1, color: SECTOR_COLORS.s1 },
          { key: "s2", path: sectorGeo.s2, color: SECTOR_COLORS.s2 },
          { key: "s3", path: sectorGeo.s3, color: SECTOR_COLORS.s3 },
        ];

        for (const sec of sectorEntries) {
          const isDimmed = focusedSector !== null && focusedSector !== sec.key;
          const isHighlighted = focusedSector === sec.key;
          nextPolylines.push(
            new gmaps.Polyline({
              path: sec.path,
              geodesic: true,
              strokeColor: sec.color,
              strokeOpacity: isDimmed ? 0.25 : 1,
              strokeWeight: isHighlighted ? 5.8 : isDetailed ? 4.2 : 3.8,
              zIndex: isHighlighted ? 14 : 11,
              map,
            })
          );
        }

        if (showDrsCorners) {
          for (const drs of sectorGeo.drsZones) {
            nextPolylines.push(
              new gmaps.Polyline({
                path: drs.path,
                geodesic: true,
                strokeColor: SECTOR_COLORS.drs,
                strokeOpacity: focusedSector ? 0.45 : 0.95,
                strokeWeight: 6.2,
                zIndex: 13,
                map,
              })
            );
            nextMarkers.push(
              new gmaps.Marker({
                position: drs.midpoint,
                map,
                title: `${drs.label} Activation Zone`,
                zIndex: 25,
                icon: {
                  url: buildDrsBadgeDataUrl(drs.label),
                  ...(gmaps.Size ? { scaledSize: new gmaps.Size(42, 19) } : {}),
                  ...(gmaps.Point ? { anchor: new gmaps.Point(21, 9.5) } : {}),
                },
              })
            );
          }

          for (const corner of sectorGeo.corners) {
            nextMarkers.push(
              new gmaps.Marker({
                position: corner.position,
                map,
                title: corner.title,
                zIndex: 23,
                icon: {
                  url: buildCornerBadgeDataUrl(corner.label),
                  ...(gmaps.Size ? { scaledSize: new gmaps.Size(26, 18) } : {}),
                  ...(gmaps.Point ? { anchor: new gmaps.Point(13, 9) } : {}),
                },
              })
            );
          }
        }

        const getSectorForPct = (pct: number): SectorKey =>
          pct < 33.333 ? "s1" : pct < 66.667 ? "s2" : "s3";

        const buildIcons = (shiftPct: number) =>
          [0, 25, 50, 75].map((base) => {
            const pct = (base + shiftPct) % 100;
            const sec = getSectorForPct(pct);
            const dimmed = focusedSector !== null && focusedSector !== sec;
            return {
              icon: {
                path: gmaps.SymbolPath.FORWARD_CLOSED_ARROW,
                scale: isDetailed ? 3.1 : 2.9,
                fillColor: SECTOR_COLORS[sec],
                fillOpacity: dimmed ? 0.25 : 1,
                strokeColor: "#FFFFFF",
                strokeOpacity: dimmed ? 0.3 : 1,
                strokeWeight: 1.4,
              },
              offset: `${pct.toFixed(2)}%`,
            };
          });

        const arrowCarrier = new gmaps.Polyline({
          path: closedPath,
          geodesic: true,
          strokeColor: "#FFFFFF",
          strokeOpacity: 0,
          strokeWeight: 1,
          zIndex: 15,
          icons: buildIcons(0),
          map,
        });
        nextPolylines.push(arrowCarrier);

        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        if (!reducedMotion) {
          const lapDurationMs = 12_000;
          let lastTs = 0;
          const step = (ts: number) => {
            if (ts - lastTs >= 36) {
              lastTs = ts;
              const pct = ((ts % lapDurationMs) / lapDurationMs) * 100;
              arrowCarrier.set("icons", buildIcons(pct));
            }
            rafId = window.requestAnimationFrame(step);
          };
          rafId = window.requestAnimationFrame(step);
        }

        // Checkered Start/Finish Strip
        const startAngle = computeStartAngleDeg(closedPath, geoPoly.centerLat);
        nextMarkers.push(
          new gmaps.Marker({
            position: closedPath[0],
            map,
            title: `${race.circuitName} Start/Finish`,
            zIndex: 28,
            icon: {
              url: buildCheckeredStartDataUrl(startAngle),
              ...(gmaps.Size ? { scaledSize: new gmaps.Size(26, 26) } : {}),
              ...(gmaps.Point ? { anchor: new gmaps.Point(13, 13) } : {}),
            },
          })
        );

        // Circuit Logo Marker at Circuit Center (detailed mode)
        if (isDetailed) {
          nextMarkers.push(
            new gmaps.Marker({
              position: { lat: geoPoly.centerLat, lng: geoPoly.centerLng },
              map,
              title: `${race.circuitName} (${identity.code} · ${isKo ? identity.trackTypeLabelKo : identity.trackTypeLabelEn})`,
              zIndex: 21,
              icon: {
                url: buildCircuitLogoMarkerDataUrl(
                  identity.code,
                  identity.trackTypeColor
                ),
                ...(gmaps.Size ? { scaledSize: new gmaps.Size(48, 22) } : {}),
                ...(gmaps.Point ? { anchor: new gmaps.Point(24, 11) } : {}),
              },
            })
          );
        }

        // S1, S2, S3 sector logo badges anchored to GPS sector positions
        const sectorBadgeMarkers: Array<{
          pos: GeoLatLng;
          color: string;
          label: string;
          title: string;
        }> = [
          {
            pos: sectorGeo.pointAtFraction(1 / 6).position,
            color: SECTOR_COLORS.s1,
            label: "S1",
            title: "Sector 1 (S1)",
          },
          ...(sectorGeo.s2.length > 0
            ? [
                {
                  pos: sectorGeo.s2[0],
                  color: SECTOR_COLORS.s2,
                  label: "S2",
                  title: "Sector 2 (S2)",
                },
              ]
            : []),
          ...(sectorGeo.s3.length > 0
            ? [
                {
                  pos: sectorGeo.s3[0],
                  color: SECTOR_COLORS.s3,
                  label: "S3",
                  title: "Sector 3 (S3)",
                },
              ]
            : []),
        ];

        for (const badge of sectorBadgeMarkers) {
          nextMarkers.push(
            new gmaps.Marker({
              position: badge.pos,
              map,
              title: badge.title,
              zIndex: 26,
              icon: {
                url: buildSectorBadgeDataUrl(badge.color, badge.label),
                ...(gmaps.Size ? { scaledSize: new gmaps.Size(22, 22) } : {}),
                ...(gmaps.Point ? { anchor: new gmaps.Point(11, 11) } : {}),
              },
            })
          );
        }

        polylinesRef.current = nextPolylines;
        markersRef.current = nextMarkers;
      }

      if (shouldFitCamera) {
        lastFittedKeyRef.current = fitKey;
        const targetPath =
          focusedSector === "s1"
            ? sectorGeo.s1
            : focusedSector === "s2"
              ? sectorGeo.s2
              : focusedSector === "s3"
                ? sectorGeo.s3
                : closedPath;

        if (map.fitBounds && targetPath.length > 0) {
          const bounds = new gmaps.LatLngBounds();
          targetPath.forEach((pt) => bounds.extend(pt));
          const compact =
            typeof window !== "undefined" && window.innerWidth < 640;
          map.fitBounds(
            bounds,
            focusedSector
              ? {
                  top: compact ? 64 : 52,
                  right: compact ? 22 : 36,
                  bottom: compact ? 58 : 52,
                  left: compact ? 22 : 36,
                }
              : {
                  top: compact ? 60 : isDetailed ? 48 : 44,
                  right: compact ? 18 : isDetailed ? 32 : 24,
                  bottom: compact ? 54 : isDetailed ? 48 : 44,
                  left: compact ? 18 : isDetailed ? 32 : 24,
                }
          );
        } else {
          map.panTo({ lat: geoPoly.centerLat, lng: geoPoly.centerLng });
          map.setZoom(geoPoly.zoom);
        }
      }
    } else {
      // Historic circuit without full polyline: show Circuit Logo marker on GPS location
      markersRef.current = [
        new gmaps.Marker({
          position: { lat: centerLat, lng: centerLng },
          map,
          title: `${race.circuitName} (${race.country})`,
          zIndex: 25,
          icon: {
            url: buildCircuitLogoMarkerDataUrl(
              identity.code,
              identity.trackTypeColor
            ),
            ...(gmaps.Size ? { scaledSize: new gmaps.Size(52, 24) } : {}),
            ...(gmaps.Point ? { anchor: new gmaps.Point(26, 12) } : {}),
          },
        }),
      ];
      if (shouldFitCamera) {
        lastFittedKeyRef.current = fitKey;
        map.panTo({ lat: centerLat, lng: centerLng });
        map.setZoom(defaultZoom);
      }
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [
    engine,
    race.id,
    race.circuitName,
    race.country,
    geoPoly,
    sectorGeo,
    closedPath,
    centerLat,
    centerLng,
    defaultZoom,
    showTrackLine,
    showDrsCorners,
    focusedSector,
    isDetailed,
    isKo,
    identity.code,
    identity.trackTypeColor,
    identity.trackTypeLabelKo,
    identity.trackTypeLabelEn,
    fitTick,
  ]);

  const handleToggleSector = (sector: SectorKey) => {
    setFocusedSectorState((prev) =>
      prev?.raceId === race.id && prev.sector === sector
        ? null
        : { raceId: race.id, sector }
    );
  };

  const handleResetView = () => {
    setFocusedSectorState(null);
    setFitTick((n) => n + 1);
  };

  // Shared Detailed Header Bar (Circuit Logo + Track Classification / Specs)
  const detailedHeader = isDetailed ? (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-f1-carbon px-3.5 py-2.5 text-white">
      <div className="flex min-w-0 items-center gap-2.5">
        <CircuitMiniLogoBadge
          circuitId={race.circuitId}
          code={identity.code}
          accentColor={identity.trackTypeColor}
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-black text-white uppercase"
              style={{ backgroundColor: identity.trackTypeColor }}
            >
              {isKo ? identity.trackTypeLabelKo : identity.trackTypeLabelEn}
            </span>
            <span className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-200 uppercase">
              {isKo ? identity.directionLabelKo : identity.directionLabelEn}
            </span>
            {identity.nightRace ? (
              <span className="rounded border border-amber-400/40 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 uppercase">
                {isKo ? "나이트" : "NIGHT"}
              </span>
            ) : null}
          </div>
          <p className="mt-1 truncate font-display text-xs font-bold text-zinc-100">
            {race.circuitName}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold text-zinc-300 tabular-nums">
        {circuit ? (
          <>
            <span>{circuit.lengthKm.toFixed(3)} km</span>
            <span className="text-zinc-600">·</span>
            <span>{circuit.laps} Laps</span>
            {trackSpec ? <span className="text-zinc-600">·</span> : null}
          </>
        ) : null}
        {trackSpec ? (
          <>
            <span>{trackSpec.turns}T</span>
            <span className="text-zinc-600">·</span>
            <span className="text-emerald-300">{trackSpec.drsZones} DRS</span>
          </>
        ) : null}
      </div>
    </div>
  ) : null;

  const renderTopControls = (
    hasOverlay: boolean,
    onReset: () => void,
    rightOffsetClass: string
  ) => (
    <div
      className={cn(
        "absolute top-2 z-20 flex flex-wrap items-center justify-end gap-1",
        rightOffsetClass
      )}
    >
      {isDetailed && hasOverlay ? (
        <>
          <button
            type="button"
            onClick={() => setShowDrsCorners((prev) => !prev)}
            className={cn(
              "cursor-pointer rounded border px-2 py-1 font-display text-[10px] font-bold shadow-sm backdrop-blur transition-colors",
              showDrsCorners
                ? "border-emerald-500 bg-emerald-600/95 text-white"
                : "border-white/20 bg-f1-carbon/90 text-white hover:border-emerald-400"
            )}
          >
            {isKo ? "DRS·코너" : "DRS·Turns"}
          </button>
          <button
            type="button"
            onClick={() => setShowTrackLine((prev) => !prev)}
            className={cn(
              "cursor-pointer rounded border px-2 py-1 font-display text-[10px] font-bold shadow-sm backdrop-blur transition-colors",
              showTrackLine
                ? "border-f1-red bg-f1-red/95 text-white"
                : "border-white/20 bg-f1-carbon/90 text-white hover:border-f1-red"
            )}
          >
            {showTrackLine
              ? isKo
                ? "트랙 ON"
                : "Track ON"
              : isKo
                ? "트랙 OFF"
                : "Track OFF"}
          </button>
        </>
      ) : null}
      <button
        type="button"
        onClick={() =>
          setMapType((prev) => (prev === "hybrid" ? "roadmap" : "hybrid"))
        }
        className="cursor-pointer rounded border border-white/20 bg-f1-carbon/90 px-2 py-1 font-display text-[10px] font-bold text-white shadow-sm backdrop-blur transition-colors hover:border-f1-red"
      >
        {mapType === "hybrid"
          ? isKo
            ? "위성"
            : "Sat"
          : isKo
            ? "지도"
            : "Map"}
      </button>
      <button
        type="button"
        onClick={onReset}
        title={isKo ? "서킷 전체 맞추기" : "Fit circuit"}
        className="cursor-pointer rounded border border-white/20 bg-f1-carbon/90 px-2 py-1 font-mono text-[10px] font-bold text-white shadow-sm backdrop-blur transition-colors hover:border-f1-red"
      >
        ↻
      </button>
    </div>
  );

  if (!apiKey || engine === "embed") {
    const didZoomOut = isCompactViewport && defaultZoom > 12;
    const embedZoom = didZoomOut ? defaultZoom - 1 : defaultZoom;
    const embedUrl = `https://maps.google.com/maps?ll=${centerLat},${centerLng}&hl=${locale}&z=${embedZoom}&t=${mapType === "hybrid" ? "k" : "m"}&output=embed`;
    const hasEmbedTrack = Boolean(embedGeo && showTrackLine);
    const showEmbedLegend = hasEmbedTrack || !isDetailed;

    const embedSectorBadges = embedGeo
      ? [
          { label: "S1", color: SECTOR_COLORS.s1, pos: embedGeo.s1Badge },
          ...(embedGeo.s2Badge
            ? [{ label: "S2", color: SECTOR_COLORS.s2, pos: embedGeo.s2Badge }]
            : []),
          ...(embedGeo.s3Badge
            ? [{ label: "S3", color: SECTOR_COLORS.s3, pos: embedGeo.s3Badge }]
            : []),
        ]
      : [];

    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-f1-border bg-f1-carbon-deep",
          className
        )}
      >
        {detailedHeader}
        <div className={cn("relative overflow-hidden", heightClass)}>
          <iframe
            key={`${race.id}-${mapType}-${locale}-${embedResetTick}-${embedZoom}`}
            src={embedUrl}
            title={`${race.circuitName} — Google Maps`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-full w-full border-0"
          />

          {/* SVG Circuit Track + S1/S2/S3 + DRS + Corners + Start/Finish + Circuit Logo Overlay */}
          {hasEmbedTrack && embedGeo ? (
            <svg
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-1/2 left-1/2 z-10 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 overflow-visible",
                didZoomOut ? "scale-50" : "scale-100"
              )}
              viewBox="-380 -380 760 760"
              fill="none"
            >
              <path
                d={embedGeo.pathD}
                stroke="#0B0B10"
                strokeOpacity="0.88"
                strokeWidth="8.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={embedGeo.s1PathD}
                stroke={SECTOR_COLORS.s1}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={embedGeo.s2PathD}
                stroke={SECTOR_COLORS.s2}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={embedGeo.s3PathD}
                stroke={SECTOR_COLORS.s3}
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {showDrsCorners ? (
                <>
                  {embedGeo.drsZones.map((drs) => (
                    <g key={drs.id}>
                      <path
                        d={drs.pathD}
                        stroke={SECTOR_COLORS.drs}
                        strokeOpacity="0.95"
                        strokeWidth="6.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <g transform={`translate(${drs.mid[0]}, ${drs.mid[1]})`}>
                        <rect
                          x="-20"
                          y="-9"
                          width="40"
                          height="18"
                          rx="4.5"
                          fill="#052E16"
                          fillOpacity="0.95"
                          stroke="#22C55E"
                          strokeWidth="1.4"
                        />
                        <text
                          x="0"
                          y="3.2"
                          textAnchor="middle"
                          fill="#86EFAC"
                          fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
                          fontSize="8"
                          fontWeight="900"
                        >
                          {drs.label}
                        </text>
                      </g>
                    </g>
                  ))}

                  {embedGeo.corners.map((corner) => (
                    <g
                      key={corner.id}
                      transform={`translate(${corner.pos[0]}, ${corner.pos[1]})`}
                    >
                      <rect
                        x="-12"
                        y="-8.5"
                        width="24"
                        height="17"
                        rx="8.5"
                        fill="#0B0B10"
                        fillOpacity="0.92"
                        stroke="#E4E4E7"
                        strokeWidth="1.3"
                      />
                      <text
                        x="0"
                        y="3.2"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
                        fontSize="8"
                        fontWeight="900"
                      >
                        {corner.label}
                      </text>
                    </g>
                  ))}
                </>
              ) : null}

              {/* Sector-Colored Flowing Directional Arrows */}
              {(
                [
                  { key: "s1", path: embedGeo.s1PathD, color: SECTOR_COLORS.s1 },
                  { key: "s2", path: embedGeo.s2PathD, color: SECTOR_COLORS.s2 },
                  { key: "s3", path: embedGeo.s3PathD, color: SECTOR_COLORS.s3 },
                ] as const
              ).map((sec) =>
                sec.path
                  ? [0, 1].map((idx) => (
                      <g key={`${sec.key}-${idx}`}>
                        <path
                          d="M-5 -4 L5.5 0 L-5 4 L-2.2 0 Z"
                          fill={sec.color}
                          stroke="#FFFFFF"
                          strokeWidth="1.4"
                          strokeLinejoin="round"
                        />
                        <animateMotion
                          dur="4s"
                          begin={`${-(idx * 2)}s`}
                          repeatCount="indefinite"
                          rotate="auto"
                          path={sec.path}
                        />
                      </g>
                    ))
                  : null
              )}

              {/* S1 / S2 / S3 Sector Logo Badges */}
              {embedSectorBadges.map((badge) => (
                <g
                  key={badge.label}
                  transform={`translate(${badge.pos[0]}, ${badge.pos[1]})`}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="9.5"
                    fill="#0B0B10"
                    stroke={badge.color}
                    strokeWidth="2.2"
                  />
                  <text
                    x="0"
                    y="3.2"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
                    fontSize="8"
                    fontWeight="900"
                  >
                    {badge.label}
                  </text>
                </g>
              ))}

              {/* Center Circuit Logo Emblem (detailed mode) */}
              {isDetailed ? (
                <g transform="translate(0, 0)">
                  <rect
                    x="-24"
                    y="-11"
                    width="48"
                    height="22"
                    rx="11"
                    fill="#0B0B10"
                    fillOpacity="0.92"
                    stroke={identity.trackTypeColor}
                    strokeWidth="1.8"
                  />
                  <rect x="-18" y="-5" width="4" height="4" fill="#FFFFFF" />
                  <rect x="-14" y="-1" width="4" height="4" fill="#FFFFFF" />
                  <rect x="-18" y="3" width="4" height="2.5" fill="#FFFFFF" />
                  <rect
                    x="-14"
                    y="-5"
                    width="4"
                    height="4"
                    fill={identity.trackTypeColor}
                  />
                  <text
                    x="7"
                    y="3.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
                    fontSize="9"
                    fontWeight="900"
                  >
                    {identity.code}
                  </text>
                </g>
              ) : null}

              {/* Checkered Start/Finish Strip */}
              <g
                transform={`translate(${embedGeo.startX}, ${embedGeo.startY}) rotate(${embedGeo.startAngleDeg})`}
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

          {renderTopControls(
            Boolean(embedGeo),
            () => setEmbedResetTick((n) => n + 1),
            "right-2"
          )}

          {/* Bottom-left Sector & Distinction Legend */}
          {showEmbedLegend ? (
            <div className="pointer-events-none absolute bottom-2 left-2 z-20 flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-2 rounded-md border border-white/15 bg-f1-carbon/90 px-2.5 py-1 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur">
              {hasEmbedTrack ? (
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#E10600]" />
                    S1
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#06B6D4]" />
                    S2
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                    S3
                  </span>
                  {showDrsCorners ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                      DRS
                    </span>
                  ) : null}
                  {isDetailed ? (
                    <>
                      <span className="text-zinc-500">|</span>
                      <span className="text-zinc-200">
                        🏁 {isKo ? "출발/결승" : "S/F"}
                      </span>
                    </>
                  ) : (
                    <span className="text-zinc-500">|</span>
                  )}
                </div>
              ) : null}
              {!isDetailed ? (
                <span className="truncate">{race.circuitName}</span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  const hasGoogleTrack = Boolean(geoPoly && showTrackLine);
  const showGoogleLegend = hasGoogleTrack || !isDetailed;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-f1-border bg-f1-carbon-deep",
        className
      )}
    >
      {detailedHeader}
      <div className={cn("relative isolate overflow-hidden", heightClass)}>
        <div ref={containerRef} className="h-full w-full" />

        {/* Top-right Controls (offset left of Google fullscreen button) */}
        {engine === "google"
          ? renderTopControls(Boolean(geoPoly), handleResetView, "right-12")
          : null}

        {/* Bottom-left Interactive Sector Distinction Legend (S1 / S2 / S3 / DRS / S/F) */}
        {showGoogleLegend ? (
          <div className="pointer-events-none absolute bottom-2 left-2 z-20 flex max-w-[calc(100%-3.5rem)] flex-wrap items-center gap-1.5 rounded-md border border-white/15 bg-f1-carbon/90 px-2 py-1 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur">
            {hasGoogleTrack ? (
              isDetailed && engine === "google" ? (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1">
                  {(
                    [
                      { key: "s1", label: "S1", color: SECTOR_COLORS.s1 },
                      { key: "s2", label: "S2", color: SECTOR_COLORS.s2 },
                      { key: "s3", label: "S3", color: SECTOR_COLORS.s3 },
                    ] as const
                  ).map((sec) => {
                    const active = focusedSector === sec.key;
                    return (
                      <button
                        key={sec.key}
                        type="button"
                        onClick={() => handleToggleSector(sec.key)}
                        title={
                          isKo
                            ? `${sec.label} 섹터 확대 보기`
                            : `Zoom to ${sec.label} sector`
                        }
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition-colors",
                          active
                            ? "bg-white text-black"
                            : "text-white hover:bg-white/15"
                        )}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: sec.color }}
                        />
                        {sec.label}
                      </button>
                    );
                  })}
                  {focusedSector ? (
                    <button
                      type="button"
                      onClick={handleResetView}
                      className="cursor-pointer rounded bg-white/15 px-1.5 py-0.5 text-[9px] text-zinc-200 hover:bg-white/25"
                    >
                      ALL
                    </button>
                  ) : null}
                  {showDrsCorners ? (
                    <span className="ml-0.5 inline-flex items-center gap-1 border-l border-white/15 pl-1.5 text-[9px] text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                      DRS
                    </span>
                  ) : null}
                  <span className="border-l border-white/15 pl-1.5 text-[9px] text-zinc-200">
                    🏁 {isKo ? "출발/결승" : "S/F"}
                  </span>
                </div>
              ) : (
                <div className="inline-flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#E10600]" />
                    S1
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#06B6D4]" />
                    S2
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                    S3
                  </span>
                  {!isDetailed ? <span className="text-zinc-500">|</span> : null}
                </div>
              )
            ) : null}
            {!isDetailed ? (
              <span className="truncate">{race.circuitName}</span>
            ) : null}
          </div>
        ) : null}

        {engine === "loading" ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-f1-carbon-deep/80 font-mono text-[11px] text-zinc-300">
            {isKo ? "서킷 지도 불러오는 중..." : "Loading circuit map..."}
          </div>
        ) : null}
      </div>
    </div>
  );
}
