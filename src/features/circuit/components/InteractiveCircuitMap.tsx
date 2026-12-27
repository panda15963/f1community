"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { env } from "@/config/env";
import {
  loadGoogleMapsJsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsMapInstance,
  type GoogleMapsMarkerInstance,
  type GoogleMapsPolylineInstance,
} from "@/lib/maps/googleMapsLoader";
import { cn } from "@/lib/utils/cn";
import { getCircuitGeoPolyline } from "../constants/circuitGeoPolylines";
import {
  buildCheckeredStartDataUrl,
  buildCircuitSectorGeometry,
  buildCornerBadgeDataUrl,
  buildDrsBadgeDataUrl,
  buildEmbedTrackGeometry,
  buildSectorBadgeDataUrl,
  SECTOR_COLORS,
  type GeoLatLng,
} from "../constants/circuitMapMeta";
import type { Circuit } from "../types/circuit";
import { CircuitWeatherBadge } from "./CircuitWeatherBadge";

type MappedCircuit = Circuit & { latitude: number; longitude: number };
type SectorKey = "s1" | "s2" | "s3";

interface InteractiveCircuitMapProps {
  circuits: MappedCircuit[];
  activeCircuit: MappedCircuit;
  mapType: "k" | "m";
  locale: string;
  onSelectCircuit: (circuitId: string) => void;
}

function buildWorldCircuitPinDataUrl(
  label: string,
  isActive: boolean
): string {
  const bg = isActive ? "#FFFFFF" : "#E10600";
  const fg = isActive ? "#E10600" : "#FFFFFF";
  const stroke = isActive ? "#E10600" : "#0B0B10";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="38" height="24" viewBox="0 0 38 24"><rect x="1.5" y="1.5" width="35" height="21" rx="10.5" fill="${bg}" stroke="${stroke}" stroke-width="2"/><text x="19" y="15.2" text-anchor="middle" fill="${fg}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="9" font-weight="900">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function buildShortCircuitCode(circuit: MappedCircuit): string {
  const raw = circuit.country.replace(/[^A-Za-z]/g, "").toUpperCase();
  if (raw.length >= 3) return raw.slice(0, 3);
  return circuit.id.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 3) || "GP";
}

export function InteractiveCircuitMap({
  circuits,
  activeCircuit,
  mapType,
  locale,
  onSelectCircuit,
}: InteractiveCircuitMapProps) {
  const apiKey = env.googleMapsApiKey;
  const isKo = locale === "ko";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<GoogleMapsMapInstance | null>(null);
  const markersRef = useRef<GoogleMapsMarkerInstance[]>([]);
  const polylinesRef = useRef<GoogleMapsPolylineInstance[]>([]);
  const worldMarkersRef = useRef<GoogleMapsMarkerInstance[]>([]);
  const tourCarMarkerRef = useRef<GoogleMapsMarkerInstance | null>(null);
  const lapHudBarRef = useRef<HTMLDivElement | null>(null);
  const lapHudPctRef = useRef<HTMLSpanElement | null>(null);

  const [engine, setEngine] = useState<"loading" | "google" | "embed">(
    apiKey ? "loading" : "embed"
  );
  const [fallbackReason, setFallbackReason] = useState<
    "no-key" | "auth" | "load" | null
  >(apiKey ? null : "no-key");
  const [showTrackLine, setShowTrackLine] = useState(true);
  const [showDrsCorners, setShowDrsCorners] = useState(true);
  const [worldMode, setWorldMode] = useState(false);
  const [focusedSectorState, setFocusedSectorState] = useState<{
    circuitId: string;
    sector: SectorKey;
  } | null>(null);
  const [lapTourCircuitId, setLapTourCircuitId] = useState<string | null>(null);
  const [lapTourSector, setLapTourSector] = useState<SectorKey>("s1");
  const [embedResetTick, setEmbedResetTick] = useState(0);
  const [googleFitTick, setGoogleFitTick] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const lastFittedKeyRef = useRef<string | null>(null);

  const focusedSector: SectorKey | null =
    focusedSectorState?.circuitId === activeCircuit.id
      ? focusedSectorState.sector
      : null;
  const isLapTourActive =
    lapTourCircuitId === activeCircuit.id &&
    !worldMode &&
    engine === "google" &&
    showTrackLine;

  // Re-fit circuit bounds after mobile WebView layout settles or orientation rotates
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
      if (!el || isLapTourActive) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (Math.abs(w - lastW) > 16 || Math.abs(h - lastH) > 16) {
        lastW = w;
        lastH = h;
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          setGoogleFitTick((n) => n + 1);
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
  }, [engine, isLapTourActive]);

  const geoPoly = useMemo(
    () => getCircuitGeoPolyline(activeCircuit.id),
    [activeCircuit.id]
  );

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
      activeCircuit.id,
      closedPath,
      geoPoly.centerLat
    );
  }, [activeCircuit.id, closedPath, geoPoly]);

  const embedOverlay = useMemo(
    () => buildEmbedTrackGeometry(geoPoly, sectorGeo),
    [geoPoly, sectorGeo]
  );

  // 1. Load official Google Maps JS API
  useEffect(() => {
    if (!apiKey) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const unsubscribeAuth = subscribeGoogleMapsAuthFailure(() => {
      if (!cancelled) {
        setFallbackReason("auth");
        setEngine("embed");
      }
    });

    async function initGoogleMap() {
      if (!container) return;
      try {
        const gmaps = await loadGoogleMapsJsApi(apiKey, locale);
        if (cancelled) return;

        const map = new gmaps.Map(container, {
          center: {
            lat: geoPoly?.centerLat ?? activeCircuit.latitude,
            lng: geoPoly?.centerLng ?? activeCircuit.longitude,
          },
          zoom: geoPoly?.zoom ?? 15,
          mapTypeId: mapType === "k" ? "hybrid" : "roadmap",
          backgroundColor: "#0B0B10",
          gestureHandling: "greedy",
          scrollwheel: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        googleMapRef.current = map;
        lastFittedKeyRef.current = null;
        setFallbackReason(null);
        setEngine("google");
      } catch {
        if (!cancelled) {
          setFallbackReason("load");
          setEngine("embed");
        }
      }
    }

    void initGoogleMap();

    return () => {
      cancelled = true;
      unsubscribeAuth();
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      worldMarkersRef.current.forEach((m) => m.setMap(null));
      worldMarkersRef.current = [];
      tourCarMarkerRef.current?.setMap(null);
      tourCarMarkerRef.current = null;
      googleMapRef.current = null;
    };
    // Initialize once per API key / locale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, locale]);

  // 2. Sync Google Maps Satellite / Standard map type
  useEffect(() => {
    if (engine === "google" && googleMapRef.current) {
      googleMapRef.current.setMapTypeId(mapType === "k" ? "hybrid" : "roadmap");
    }
  }, [engine, mapType]);

  // 3. Draw S1/S2/S3 Sector Polylines, DRS Zones, Corner Markers, OR World 24-Circuit Pins
  useEffect(() => {
    if (engine !== "google" || !googleMapRef.current || !window.google?.maps) {
      return;
    }

    const gmaps = window.google.maps;
    const map = googleMapRef.current;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    worldMarkersRef.current.forEach((m) => m.setMap(null));
    worldMarkersRef.current = [];

    let rafId: number | null = null;

    // --- WORLD PIN MODE (All 24 F1 Circuits) ---
    if (worldMode) {
      map.setTilt?.(0);
      const bounds = new gmaps.LatLngBounds();
      const nextWorldMarkers: GoogleMapsMarkerInstance[] = [];

      circuits.forEach((circuit) => {
        const pos = { lat: circuit.latitude, lng: circuit.longitude };
        bounds.extend(pos);
        const isActive = circuit.id === activeCircuit.id;
        const code = buildShortCircuitCode(circuit);

        const marker = new gmaps.Marker({
          position: pos,
          map,
          title: `${circuit.name} (${circuit.city}, ${circuit.country})`,
          zIndex: isActive ? 50 : 20,
          icon: {
            url: buildWorldCircuitPinDataUrl(code, isActive),
            ...(gmaps.Size ? { scaledSize: new gmaps.Size(38, 24) } : {}),
            ...(gmaps.Point ? { anchor: new gmaps.Point(19, 12) } : {}),
          },
        });
        marker.addListener?.("click", () => {
          setWorldMode(false);
          setFocusedSectorState(null);
          setLapTourCircuitId(null);
          lastFittedKeyRef.current = null;
          onSelectCircuit(circuit.id);
        });
        nextWorldMarkers.push(marker);
      });

      worldMarkersRef.current = nextWorldMarkers;
      if (map.fitBounds && circuits.length > 1) {
        const compact =
          typeof window !== "undefined" && window.innerWidth < 640;
        map.fitBounds(bounds, {
          top: compact ? 84 : 52,
          right: compact ? 20 : 40,
          bottom: compact ? 44 : 44,
          left: compact ? 20 : 40,
        });
      } else {
        map.panTo({ lat: 25, lng: 15 });
        map.setZoom(2);
      }
      lastFittedKeyRef.current = "world";
      return;
    }

    // --- SINGLE CIRCUIT DETAIL MODE ---
    const fitKey = `${activeCircuit.id}:${focusedSector ?? "all"}:${googleFitTick}`;
    const shouldFitCamera = lastFittedKeyRef.current !== fitKey;

    if (geoPoly && sectorGeo && closedPath.length >= 4) {
      if (showTrackLine) {
        const nextPolylines: GoogleMapsPolylineInstance[] = [];
        const nextMarkers: GoogleMapsMarkerInstance[] = [];

        // Dark contrast asphalt casing around full circuit
        nextPolylines.push(
          new gmaps.Polyline({
            path: closedPath,
            geodesic: true,
            strokeColor: "#0B0B10",
            strokeOpacity: focusedSector ? 0.55 : 0.88,
            strokeWeight: 8.5,
            zIndex: 10,
            map,
          })
        );

        // Sector 1, Sector 2, Sector 3 with interactive focus emphasis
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
              strokeWeight: isHighlighted ? 6 : 4.4,
              zIndex: isHighlighted ? 14 : 11,
              map,
            })
          );
        }

        // Feature 3: DRS Zone Highlights (Neon Green) + Corner Apex Badges
        if (showDrsCorners) {
          for (const drs of sectorGeo.drsZones) {
            nextPolylines.push(
              new gmaps.Polyline({
                path: drs.path,
                geodesic: true,
                strokeColor: SECTOR_COLORS.drs,
                strokeOpacity: focusedSector ? 0.45 : 0.95,
                strokeWeight: 6.5,
                zIndex: 13,
                map,
              })
            );
            nextMarkers.push(
              new gmaps.Marker({
                position: drs.midpoint,
                map,
                title: `${drs.label} Activation Zone`,
                zIndex: 24,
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
                zIndex: 22,
                icon: {
                  url: buildCornerBadgeDataUrl(corner.label),
                  ...(gmaps.Size ? { scaledSize: new gmaps.Size(26, 18) } : {}),
                  ...(gmaps.Point ? { anchor: new gmaps.Point(13, 9) } : {}),
                },
              })
            );
          }
        }

        // Sector-colored gliding directional arrows (paused during Virtual Lap Tour so the Follow-Cam F1 car takes center stage)
        if (!isLapTourActive) {
          const getSectorForPct = (pct: number): SectorKey =>
            pct < 33.333 ? "s1" : pct < 66.667 ? "s2" : "s3";

          const buildArrowIcons = (shiftPct: number) =>
            [0, 20, 40, 60, 80].map((base) => {
              const pct = (base + shiftPct) % 100;
              const sec = getSectorForPct(pct);
              const dimmed = focusedSector !== null && focusedSector !== sec;
              return {
                icon: {
                  path: 1, // FORWARD_CLOSED_ARROW
                  scale: 3.3,
                  fillColor: SECTOR_COLORS[sec],
                  fillOpacity: dimmed ? 0.25 : 1,
                  strokeColor: "#FFFFFF",
                  strokeOpacity: dimmed ? 0.3 : 1,
                  strokeWeight: 1.5,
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
            icons: buildArrowIcons(0),
            map,
          });
          nextPolylines.push(arrowCarrier);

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
                arrowCarrier.set("icons", buildArrowIcons(pct));
              }
              rafId = window.requestAnimationFrame(step);
            };
            rafId = window.requestAnimationFrame(step);
          }
        }

        // Checkered Start/Finish Strip
        const angle = embedOverlay?.startAngleDeg ?? 0;
        nextMarkers.push(
          new gmaps.Marker({
            position: closedPath[0],
            map,
            title: `${activeCircuit.name} Start/Finish (S1)`,
            zIndex: 28,
            icon: {
              url: buildCheckeredStartDataUrl(angle),
              ...(gmaps.Size ? { scaledSize: new gmaps.Size(28, 28) } : {}),
              ...(gmaps.Point ? { anchor: new gmaps.Point(14, 14) } : {}),
            },
          })
        );

        // S1, S2 & S3 Sector Logo Markers
        nextMarkers.push(
          new gmaps.Marker({
            position: sectorGeo.pointAtFraction(1 / 6).position,
            map,
            title: "Sector 1 (S1)",
            zIndex: 26,
            icon: {
              url: buildSectorBadgeDataUrl(SECTOR_COLORS.s1, "S1"),
              ...(gmaps.Size ? { scaledSize: new gmaps.Size(22, 22) } : {}),
              ...(gmaps.Point ? { anchor: new gmaps.Point(11, 11) } : {}),
            },
          })
        );
        if (sectorGeo.s2.length > 0) {
          nextMarkers.push(
            new gmaps.Marker({
              position: sectorGeo.s2[0],
              map,
              title: "Sector 2 Start (S2)",
              zIndex: 26,
              icon: {
                url: buildSectorBadgeDataUrl(SECTOR_COLORS.s2, "S2"),
                ...(gmaps.Size ? { scaledSize: new gmaps.Size(22, 22) } : {}),
                ...(gmaps.Point ? { anchor: new gmaps.Point(11, 11) } : {}),
              },
            })
          );
        }
        if (sectorGeo.s3.length > 0) {
          nextMarkers.push(
            new gmaps.Marker({
              position: sectorGeo.s3[0],
              map,
              title: "Sector 3 Start (S3)",
              zIndex: 26,
              icon: {
                url: buildSectorBadgeDataUrl(SECTOR_COLORS.s3, "S3"),
                ...(gmaps.Size ? { scaledSize: new gmaps.Size(22, 22) } : {}),
                ...(gmaps.Point ? { anchor: new gmaps.Point(11, 11) } : {}),
              },
            })
          );
        }

        polylinesRef.current = nextPolylines;
        markersRef.current = nextMarkers;
      }

      if (shouldFitCamera && !isLapTourActive) {
        lastFittedKeyRef.current = fitKey;
        map.setTilt?.(0);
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
                  top: compact ? 92 : 64,
                  right: compact ? 22 : 52,
                  bottom: compact ? 74 : 64,
                  left: compact ? 22 : 52,
                }
              : {
                  top: compact ? 92 : 60,
                  right: compact ? 20 : 44,
                  bottom: compact ? 70 : 60,
                  left: compact ? 20 : 44,
                }
          );
        } else {
          map.panTo({ lat: geoPoly.centerLat, lng: geoPoly.centerLng });
          map.setZoom(geoPoly.zoom);
        }
      }
    } else if (shouldFitCamera && !isLapTourActive) {
      lastFittedKeyRef.current = fitKey;
      map.panTo({
        lat: activeCircuit.latitude,
        lng: activeCircuit.longitude,
      });
      map.setZoom(15);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [
    engine,
    worldMode,
    circuits,
    activeCircuit.id,
    activeCircuit.name,
    activeCircuit.latitude,
    activeCircuit.longitude,
    geoPoly,
    sectorGeo,
    closedPath,
    embedOverlay,
    showTrackLine,
    showDrsCorners,
    focusedSector,
    isLapTourActive,
    googleFitTick,
    onSelectCircuit,
  ]);

  // 4. Feature 1: Virtual Lap Tour (Zoomed-In 60fps Smooth Arrow Follow-Cam)
  useEffect(() => {
    tourCarMarkerRef.current?.setMap(null);
    tourCarMarkerRef.current = null;

    if (
      !isLapTourActive ||
      !googleMapRef.current ||
      !window.google?.maps ||
      !geoPoly ||
      !sectorGeo
    ) {
      return;
    }

    const gmaps = window.google.maps;
    const map = googleMapRef.current;

    const initial = sectorGeo.pointAtFraction(0);
    // Zoom in tightly on the moving arrow so corners & track kerbs are clearly visible
    const followZoom = 18;
    const applyCamera = (pos: GeoLatLng, zoom?: number) => {
      if (map.moveCamera) {
        map.moveCamera({
          center: pos,
          ...(typeof zoom === "number" ? { zoom, tilt: 0 } : {}),
        });
      } else {
        if (typeof zoom === "number") {
          map.setTilt?.(0);
          map.setZoom(zoom);
        }
        if (map.setCenter) {
          map.setCenter(pos);
        } else {
          map.panTo(pos);
        }
      }
    };

    applyCamera(initial.position, followZoom);

    const buildCarIcon = (headingDeg: number, sector: SectorKey) => ({
      path: 1, // FORWARD_CLOSED_ARROW
      scale: 6.5,
      rotation: headingDeg,
      fillColor: SECTOR_COLORS[sector],
      fillOpacity: 1,
      strokeColor: "#FFFFFF",
      strokeWeight: 2.4,
    });

    const carMarker = new gmaps.Marker({
      position: initial.position,
      map,
      title: `${activeCircuit.name} Virtual Lap Car`,
      zIndex: 45,
      optimized: false,
      icon: buildCarIcon(initial.headingDeg, initial.sector),
    });
    tourCarMarkerRef.current = carMarker;

    const cosLat = Math.max(0.1, Math.cos((geoPoly.centerLat * Math.PI) / 180));
    const computeBearing = (from: GeoLatLng, to: GeoLatLng) => {
      const dy = to.lat - from.lat;
      const dx = (to.lng - from.lng) * cosLat;
      return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
    };

    const lerpAngleDeg = (current: number, target: number, alpha: number) => {
      const diff = ((((target - current) % 360) + 540) % 360) - 180;
      return (current + diff * alpha + 360) % 360;
    };

    // Slightly calmer pace at zoom 18 so surrounding tiles stay preloaded without white edges
    const lapDurationMs = 36_000;
    const warmupDelayMs = 420;
    let startedAt = 0;
    let prevTs = 0;
    let rafId: number | null = null;
    let warmupTimer: number | null = null;
    let camLat = initial.position.lat;
    let camLng = initial.position.lng;
    let smoothHeading = initial.headingDeg;
    let renderedHeading = initial.headingDeg;
    let lastSector: SectorKey = initial.sector;
    let lastRenderedPct = -1;
    if (lapHudBarRef.current) lapHudBarRef.current.style.width = "0%";
    if (lapHudPctRef.current) lapHudPctRef.current.textContent = "0%";

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const elapsed = now - startedAt;
      const frac = (elapsed % lapDurationMs) / lapDurationMs;
      const sample = sectorGeo.pointAtFraction(frac);

      // Look slightly ahead along the track for natural corner steering while keeping arrow centered
      const lookAhead = sectorGeo.pointAtFraction(frac + 0.006);
      const targetHeading = computeBearing(sample.position, lookAhead.position);

      const headingAlpha = 1 - Math.exp(-9.5 * dt);
      const camAlpha = 1 - Math.exp(-7 * dt);

      smoothHeading = lerpAngleDeg(smoothHeading, targetHeading, headingAlpha);

      const camTargetLat =
        sample.position.lat * 0.88 + lookAhead.position.lat * 0.12;
      const camTargetLng =
        sample.position.lng * 0.88 + lookAhead.position.lng * 0.12;
      camLat += (camTargetLat - camLat) * camAlpha;
      camLng += (camTargetLng - camLng) * camAlpha;

      carMarker.setPosition?.(sample.position);

      const rawDelta = Math.abs(smoothHeading - renderedHeading);
      const headingDelta = Math.min(rawDelta, 360 - rawDelta);
      if (headingDelta >= 0.8 || sample.sector !== lastSector) {
        renderedHeading = smoothHeading;
        carMarker.setIcon?.(buildCarIcon(smoothHeading, sample.sector));
      }

      applyCamera({ lat: camLat, lng: camLng });

      // Update HUD progress bar via DOM refs (zero React re-renders per frame)
      const pct = Math.round(frac * 100);
      if (pct !== lastRenderedPct) {
        lastRenderedPct = pct;
        if (lapHudPctRef.current) {
          lapHudPctRef.current.textContent = `${pct}%`;
        }
        if (lapHudBarRef.current) {
          lapHudBarRef.current.style.width = `${pct}%`;
        }
      }

      if (sample.sector !== lastSector) {
        lastSector = sample.sector;
        setLapTourSector(sample.sector);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Brief warm-up pause after zooming to 18 so initial high-res tiles finish painting
    warmupTimer = window.setTimeout(() => {
      startedAt = performance.now();
      prevTs = startedAt;
      rafId = window.requestAnimationFrame(tick);
    }, warmupDelayMs);

    return () => {
      if (warmupTimer !== null) window.clearTimeout(warmupTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      carMarker.setMap(null);
      tourCarMarkerRef.current = null;
      map.setTilt?.(0);
    };
  }, [isLapTourActive, geoPoly, sectorGeo, activeCircuit.name]);

  const handleToggleSector = (sector: SectorKey) => {
    setWorldMode(false);
    setLapTourCircuitId(null);
    setFocusedSectorState((prev) =>
      prev?.circuitId === activeCircuit.id && prev.sector === sector
        ? null
        : { circuitId: activeCircuit.id, sector }
    );
  };

  const handleResetView = () => {
    setWorldMode(false);
    setLapTourCircuitId(null);
    setFocusedSectorState(null);
    setGoogleFitTick((n) => n + 1);
  };

  const handleToggleLapTour = () => {
    if (isLapTourActive) {
      setLapTourCircuitId(null);
      setGoogleFitTick((n) => n + 1);
    } else {
      setWorldMode(false);
      setFocusedSectorState(null);
      setShowTrackLine(true);
      setLapTourSector("s1");
      setLapTourCircuitId(activeCircuit.id);
    }
  };

  const handleToggleWorldMode = () => {
    setLapTourCircuitId(null);
    setFocusedSectorState(null);
    setWorldMode((prev) => !prev);
  };

  if (!apiKey || engine === "embed") {
    const centerLat = geoPoly?.centerLat ?? activeCircuit.latitude;
    const centerLng = geoPoly?.centerLng ?? activeCircuit.longitude;
    const baseZoom = geoPoly?.zoom ?? 15;
    const didZoomOut = isCompactViewport && baseZoom > 12;
    const zoom = didZoomOut ? baseZoom - 1 : baseZoom;
    const googleEmbedUrl = `https://maps.google.com/maps?ll=${centerLat},${centerLng}&hl=${locale}&z=${zoom}&t=${mapType}&output=embed`;

    return (
      <div className="relative h-full min-h-[420px] w-full overflow-hidden sm:min-h-[480px]">
        <iframe
          key={`${activeCircuit.id}-${mapType}-${locale}-${embedResetTick}-${zoom}`}
          src={googleEmbedUrl}
          title={`${activeCircuit.name} — Google Maps`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="h-full min-h-[420px] w-full border-0 sm:min-h-[480px]"
        />

        {showTrackLine && embedOverlay ? (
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
              d={embedOverlay.pathD}
              stroke="#0B0B10"
              strokeOpacity="0.88"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={embedOverlay.pathD}
              pathLength={100}
              stroke={SECTOR_COLORS.s1}
              strokeWidth="4.4"
              strokeDasharray="33.5 100"
              strokeDashoffset="0"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={embedOverlay.pathD}
              pathLength={100}
              stroke={SECTOR_COLORS.s2}
              strokeWidth="4.4"
              strokeDasharray="33.5 100"
              strokeDashoffset="-33.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={embedOverlay.pathD}
              pathLength={100}
              stroke={SECTOR_COLORS.s3}
              strokeWidth="4.4"
              strokeDasharray="34 100"
              strokeDashoffset="-66.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {(
              [
                { key: "s1", path: embedOverlay.s1PathD, color: SECTOR_COLORS.s1 },
                { key: "s2", path: embedOverlay.s2PathD, color: SECTOR_COLORS.s2 },
                { key: "s3", path: embedOverlay.s3PathD, color: SECTOR_COLORS.s3 },
              ] as const
            ).map((sec) =>
              sec.path
                ? [0, 1].map((idx) => (
                    <g key={`${sec.key}-${idx}`}>
                      <path
                        d="M-5.5 -4.5 L6 0 L-5.5 4.5 L-2.4 0 Z"
                        fill={sec.color}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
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

        {/* Bottom Overlays (Responsive stack on mobile so Sector Legend & Weather never collide) */}
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex flex-col items-start gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          {embedOverlay && showTrackLine ? (
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-white/15 bg-f1-carbon/90 px-2.5 py-1.5 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur">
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
              <span className="text-zinc-400">|</span>
              <span className="text-[9px] text-amber-300">
                {fallbackReason === "auth"
                  ? isKo
                    ? "JS API 키 인증 실패 (Cloud 결제·리퍼러 확인)"
                    : "JS API Auth Failed (Check Cloud Key/Billing)"
                  : fallbackReason === "load"
                    ? isKo
                      ? "JS API 로드 실패 (Embed 폴백)"
                      : "JS API Load Failed (Embed Fallback)"
                    : isKo
                      ? "Embed 폴백 (API 키 적용 후 재시작/재배포 필요)"
                      : "Embed Fallback (Restart/Redeploy with API Key)"}
              </span>
            </div>
          ) : (
            <div />
          )}

          <CircuitWeatherBadge
            circuitId={activeCircuit.id}
            latitude={activeCircuit.latitude}
            longitude={activeCircuit.longitude}
            isKo={isKo}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate z-0 h-full min-h-[420px] w-full sm:min-h-[480px]">
      <div
        ref={containerRef}
        className="h-full min-h-[420px] w-full sm:min-h-[480px]"
      />

      {/* Top-Left Virtual Lap Tour Live Telemetry HUD (drops below controls on very narrow screens) */}
      {isLapTourActive ? (
        <div className="pointer-events-none absolute top-14 left-2.5 z-20 flex flex-col gap-1.5 rounded-lg border border-white/20 bg-f1-carbon/90 px-3 py-2 font-mono text-[10px] font-bold text-white shadow-lg backdrop-blur sm:top-3 sm:left-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-f1-red" />
            <span className="tracking-wider uppercase">
              {isKo ? "가상 랩 투어" : "LAP TOUR"}
            </span>
            <span
              className="rounded px-1.5 py-0.5 text-[9px] font-black text-white uppercase"
              style={{ backgroundColor: SECTOR_COLORS[lapTourSector] }}
            >
              {lapTourSector.toUpperCase()}
            </span>
            <span ref={lapHudPctRef} className="tabular-nums text-zinc-200">
              0%
            </span>
          </div>
          <div className="h-1.5 w-36 overflow-hidden rounded-full bg-white/15">
            <div
              ref={lapHudBarRef}
              className="h-full w-0 rounded-full"
              style={{
                backgroundColor: SECTOR_COLORS[lapTourSector],
              }}
            />
          </div>
        </div>
      ) : worldMode ? (
        <div className="pointer-events-none absolute top-14 left-2.5 z-20 rounded-md border border-white/20 bg-f1-carbon/90 px-2.5 py-1.5 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur sm:top-3 sm:left-3">
          {isKo
            ? `전 세계 ${circuits.length}개 F1 서킷 · 핀 클릭 시 바로 이동`
            : `${circuits.length} F1 Circuits · Click any pin to zoom in`}
        </div>
      ) : null}

      {/* Top-Right Interactive Control Bar */}
      {engine === "google" ? (
        <div className="absolute top-2.5 right-14 left-2.5 z-20 flex flex-wrap items-center justify-end gap-1 sm:top-3 sm:left-auto sm:gap-1.5">
          {geoPoly && !worldMode ? (
            <button
              type="button"
              onClick={handleToggleLapTour}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold tracking-wide uppercase shadow-md transition-colors sm:px-2.5 sm:py-1.5 sm:text-[11px]",
                isLapTourActive
                  ? "border-amber-400 bg-amber-500 text-black"
                  : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-f1-red hover:text-f1-red"
              )}
            >
              {isLapTourActive
                ? isKo
                  ? "■ 정지"
                  : "■ Stop"
                : isKo
                  ? "▶ 랩 투어"
                  : "▶ Lap Tour"}
            </button>
          ) : null}

          {geoPoly && !worldMode ? (
            <button
              type="button"
              onClick={() => setShowDrsCorners((prev) => !prev)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold tracking-wide uppercase shadow-md transition-colors sm:px-2.5 sm:py-1.5 sm:text-[11px]",
                showDrsCorners
                  ? "border-emerald-500 bg-emerald-600 text-white"
                  : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-emerald-500"
              )}
            >
              {isKo ? "DRS·코너" : "DRS·Turns"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggleWorldMode}
            className={cn(
              "cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold tracking-wide uppercase shadow-md transition-colors sm:px-2.5 sm:py-1.5 sm:text-[11px]",
              worldMode
                ? "border-f1-red bg-f1-red text-white"
                : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-f1-red hover:text-f1-red"
            )}
          >
            {worldMode
              ? isKo
                ? "서킷 확대"
                : "Circuit Zoom"
              : isKo
                ? `세계 ${circuits.length}서킷`
                : `World (${circuits.length})`}
          </button>

          {geoPoly && !worldMode ? (
            <>
              <button
                type="button"
                onClick={() => setShowTrackLine((prev) => !prev)}
                className={cn(
                  "cursor-pointer rounded-md border px-2 py-1 font-display text-[10px] font-bold tracking-wide uppercase shadow-md transition-colors sm:px-2.5 sm:py-1.5 sm:text-[11px]",
                  showTrackLine
                    ? "border-f1-red bg-f1-red text-white"
                    : "border-f1-border bg-f1-surface/95 text-f1-text hover:border-f1-red"
                )}
              >
                {showTrackLine
                  ? isKo
                    ? "트랙 선 ON"
                    : "Track ON"
                  : isKo
                    ? "트랙 선 OFF"
                    : "Track OFF"}
              </button>
              <button
                type="button"
                onClick={handleResetView}
                title={isKo ? "서킷 전체 보기" : "Fit full circuit"}
                className="cursor-pointer rounded-md border border-f1-border bg-f1-surface/95 px-2 py-1 font-mono text-[10px] font-bold text-f1-text shadow-md transition-colors hover:border-f1-red hover:text-f1-red sm:px-2.5 sm:py-1.5 sm:text-[11px]"
              >
                {isKo ? "재정렬 ↻" : "Fit ↻"}
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {/* Bottom Overlays: Responsive Stack on Mobile -> Split Left/Right on Desktop */}
      {!worldMode ? (
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex flex-col items-start gap-1.5 sm:right-14 sm:bottom-3 sm:left-3 sm:flex-row sm:items-end sm:justify-between">
          {geoPoly && showTrackLine && engine === "google" ? (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-md border border-white/15 bg-f1-carbon/90 p-1 font-mono text-[10px] font-bold text-white shadow-md backdrop-blur">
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
                        ? `${sec.label} 구간만 확대 보기`
                        : `Zoom to ${sec.label} sector`
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 transition-colors",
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
                  className="cursor-pointer rounded bg-white/15 px-1.5 py-1 text-[9px] text-zinc-200 hover:bg-white/25"
                >
                  ALL
                </button>
              ) : null}
              {showDrsCorners ? (
                <span className="ml-0.5 inline-flex items-center gap-1 border-l border-white/15 pl-2 text-[9px] text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                  DRS
                </span>
              ) : null}
              <span className="border-l border-white/15 pl-2 text-[9px] text-emerald-400">
                {isKo ? "GPS 연동" : "GPS"}
              </span>
            </div>
          ) : (
            <div />
          )}

          <CircuitWeatherBadge
            circuitId={activeCircuit.id}
            latitude={activeCircuit.latitude}
            longitude={activeCircuit.longitude}
            isKo={isKo}
          />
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
