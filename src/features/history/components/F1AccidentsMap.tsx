"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/common/Card";
import { env } from "@/config/env";
import { getCircuitGeoPolyline } from "@/features/circuit/constants/circuitGeoPolylines";
import {
  loadGoogleMapsJsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsMapInstance,
  type GoogleMapsNamespace,
  type GoogleMapsPolylineInstance,
} from "@/lib/maps/googleMapsLoader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import { AccidentSpotVideoCard } from "./AccidentSpotVideoCard";
import {
  buildArchiveMapEvents,
  buildSeasonDnfClustersInput,
  clusterEventsByVenue,
  spreadCoincidentAccidentSpots,
  type AccidentMapEvent,
  type AccidentVenueCluster,
  type SeasonRaceAccidentRecord,
} from "../data/accidentMapCoords";
import type {
  F1MajorIncident,
  IncidentCategory,
  MemorialEntryTuple,
  MemorialEventType,
} from "../data/f1HistoryData";

interface F1AccidentsMapProps {
  incidents: readonly F1MajorIncident[];
  memorialRoll: readonly MemorialEntryTuple[];
  activeDecade: string;
  focusedVenueId?: string | null;
  focusNonce?: number;
}

type LayerMode = "all" | "incident" | "memorial" | "season_dnf";

const SEASON_OPTIONS: number[] = Array.from(
  { length: 2026 - 1950 + 1 },
  (_, i) => 2026 - i
);

// Client-side session cache for live Jolpica race accident DNF queries
const seasonDnfCache = new Map<number, SeasonRaceAccidentRecord[]>();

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

const PIN_TONE_COLORS: Record<
  AccidentVenueCluster["pinTone"],
  { fill: string; stroke: string; labelKo: string; labelEn: string }
> = {
  fatality: {
    fill: "#E10600",
    stroke: "#FFFFFF",
    labelKo: "치명적 비극 · 추모",
    labelEn: "Fatality / Memorial",
  },
  turning_point: {
    fill: "#F97316",
    stroke: "#FFFFFF",
    labelKo: "안전 전환점",
    labelEn: "Safety Turning Point",
  },
  title_collision: {
    fill: "#F59E0B",
    stroke: "#111827",
    labelKo: "타이틀 충돌",
    labelEn: "Title Collision",
  },
  survival: {
    fill: "#10B981",
    stroke: "#FFFFFF",
    labelKo: "기적적 생존",
    labelEn: "Miraculous Survival",
  },
  dnf: {
    fill: "#0EA5E9",
    stroke: "#FFFFFF",
    labelKo: "시즌 레이스 사고·충돌",
    labelEn: "Race Crash / Collision DNF",
  },
};

const INCIDENT_CAT_BADGE: Record<
  IncidentCategory,
  { ko: string; en: string; cls: string }
> = {
  fatality: {
    ko: "비극·추모",
    en: "Fatality",
    cls: "border-zinc-500/40 bg-zinc-500/15 text-zinc-700 dark:text-zinc-200",
  },
  survival: {
    ko: "생존",
    en: "Survival",
    cls: "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
  title_collision: {
    ko: "타이틀 충돌",
    en: "Title Clash",
    cls: "border-amber-500/45 bg-amber-500/12 text-amber-700 dark:text-amber-300",
  },
  turning_point: {
    ko: "안전 전환점",
    en: "Turning Point",
    cls: "border-f1-red/40 bg-f1-red/12 text-f1-red",
  },
};

const MEMORIAL_TYPE_BADGE: Record<
  MemorialEventType,
  { ko: string; en: string; cls: string }
> = {
  gp: {
    ko: "추모 · GP 주말",
    en: "Memorial · GP",
    cls: "border-f1-red/35 bg-f1-red/12 text-f1-red",
  },
  indy500: {
    ko: "추모 · 인디 500",
    en: "Memorial · Indy 500",
    cls: "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300",
  },
  test: {
    ko: "추모 · 테스트",
    en: "Memorial · Test",
    cls: "border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  non_champ: {
    ko: "추모 · 비챔피언십",
    en: "Memorial · Non-Champ",
    cls: "border-zinc-500/35 bg-zinc-500/12 text-zinc-700 dark:text-zinc-300",
  },
};

function getEventTone(ev: AccidentMapEvent): AccidentVenueCluster["pinTone"] {
  if (ev.source === "memorial") return "fatality";
  if (ev.source === "season_dnf") return "dnf";
  if (ev.category === "fatality") return "fatality";
  if (ev.category === "turning_point") return "turning_point";
  if (ev.category === "title_collision") return "title_collision";
  return "survival";
}

function escapeSvgText(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildClusterPinSvg(
  count: number,
  tone: AccidentVenueCluster["pinTone"],
  isSelected: boolean
): string {
  const { fill, stroke } = PIN_TONE_COLORS[tone];
  const size = isSelected ? 40 : count >= 5 ? 34 : 28;
  const half = size / 2;
  const radius = isSelected ? 14 : count >= 5 ? 12 : 10;
  const textColor = tone === "title_collision" ? "#111827" : "#FFFFFF";
  const ring = isSelected
    ? `<circle cx="${half}" cy="${half}" r="${radius + 4}" fill="none" stroke="${fill}" stroke-width="2.5" stroke-opacity="0.55"/>`
    : "";
  const label = count > 99 ? "99+" : String(count);
  const fontSize = label.length >= 3 ? 9 : isSelected ? 12 : 10.5;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${ring}<circle cx="${half}" cy="${half}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.5 : 1.8}"/><text x="${half}" y="${half + 0.5}" text-anchor="middle" dominant-baseline="central" font-family="system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="800" fill="${textColor}">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Accurately estimates rendered SVG label width for mixed Korean/CJK, Latin, digits, and punctuation
 * so pin pills always expand to fit the full text without any truncation or clipping.
 */
function estimateSvgLabelWidth(text: string, fontSize: number): number {
  let units = 0;
  for (const ch of text) {
    if (/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF\u4E00-\u9FFF\u3040-\u30FF]/.test(ch)) {
      units += 1.08;
    } else if (/[MW@#%&]/.test(ch)) {
      units += 0.88;
    } else if (/[A-Z]/.test(ch)) {
      units += 0.72;
    } else if (/[0-9]/.test(ch)) {
      units += 0.64;
    } else if (/[\s·.,:'|!Iil1/]/.test(ch)) {
      units += 0.36;
    } else {
      units += 0.6;
    }
  }
  return Math.ceil(units * fontSize);
}

/**
 * Labeled exact-corner accident marker pin rendered when zoomed into a circuit.
 * Never truncates label text; pill width expands dynamically to fit the full text.
 */
function buildSpotPinSvg(
  labelText: string,
  tone: AccidentVenueCluster["pinTone"],
  isSelected: boolean
): { url: string; width: number; height: number; anchorX: number; anchorY: number } {
  const { fill } = PIN_TONE_COLORS[tone];
  const fullText = labelText.trim();
  const safeText = escapeSvgText(fullText);
  const fontSize = isSelected ? 11 : 10;
  const textW = estimateSvgLabelWidth(fullText, fontSize);
  // Generous left (dot + gap) and right padding with NO upper width cap
  const pillW = Math.max(82, textW + 36);
  const pillH = isSelected ? 28 : 24;
  const pad = isSelected ? 6 : 3;
  const dotR = isSelected ? 6 : 4.5;
  const stemH = 10;
  const width = pillW + pad * 2;
  const height = pad + pillH + stemH + dotR + 6;
  const cx = width / 2;
  const dotCy = height - dotR - 4;
  const bg = isSelected ? fill : "#11141E";
  const borderColor = isSelected ? "#FFFFFF" : fill;
  const textColor =
    isSelected && tone === "title_collision" ? "#111827" : "#FFFFFF";

  const halo = isSelected
    ? `<circle cx="${cx}" cy="${dotCy}" r="${dotR + 4.5}" fill="${fill}" fill-opacity="0.32" stroke="#FFFFFF" stroke-width="1.2"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="${pad}" y="${pad}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="${bg}" fill-opacity="0.95" stroke="${borderColor}" stroke-width="${isSelected ? 2.2 : 1.6}"/>
    <circle cx="${pad + 12}" cy="${pad + pillH / 2}" r="3.4" fill="${isSelected ? textColor : fill}"/>
    <text x="${pad + 21}" y="${pad + pillH / 2 + 0.5}" dominant-baseline="central" font-family="system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="800" fill="${textColor}">${safeText}</text>
    <line x1="${cx}" y1="${pad + pillH}" x2="${cx}" y2="${dotCy - dotR}" stroke="${borderColor}" stroke-width="2"/>
    ${halo}
    <circle cx="${cx}" cy="${dotCy}" r="${dotR}" fill="${fill}" stroke="#FFFFFF" stroke-width="2"/>
  </svg>`;

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    width,
    height,
    anchorX: cx,
    anchorY: dotCy,
  };
}

function getEventBadge(ev: AccidentMapEvent, isKo: boolean) {
  if (ev.source === "incident" && ev.category) {
    const meta = INCIDENT_CAT_BADGE[ev.category];
    return { label: isKo ? meta.ko : meta.en, cls: meta.cls };
  }
  if (ev.source === "memorial" && ev.memorialType) {
    const meta = MEMORIAL_TYPE_BADGE[ev.memorialType];
    return { label: isKo ? meta.ko : meta.en, cls: meta.cls };
  }
  return {
    label: isKo ? "레이스 사고·충돌 DNF" : "Race Crash DNF",
    cls: "border-sky-500/40 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  };
}

export function F1AccidentsMap({
  incidents,
  memorialRoll,
  activeDecade,
  focusedVenueId,
  focusNonce = 0,
}: F1AccidentsMapProps) {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const hasGoogleApiKey = Boolean(env.googleMapsApiKey);

  const [selectedSeason, setSelectedSeason] = useState<"all" | number>("all");
  const [layerMode, setLayerMode] = useState<LayerMode>("all");
  const [selectedVenueState, setSelectedVenueState] = useState<{
    venueId: string | null;
    zoomed: boolean;
    nonce: number;
  }>({ venueId: null, zoomed: false, nonce: 0 });
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [gmapsReady, setGmapsReady] = useState(false);
  const [gmapsFailed, setGmapsFailed] = useState(false);

  const [seasonDnfRecords, setSeasonDnfRecords] = useState<
    SeasonRaceAccidentRecord[]
  >([]);
  const [seasonDnfLoading, setSeasonDnfLoading] = useState(false);
  const [seasonDnfStatus, setSeasonDnfStatus] = useState<
    "idle" | "loaded" | "empty" | "error"
  >("idle");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const dossierScrollRef = useRef<HTMLDivElement | null>(null);
  const gmapsApiRef = useRef<GoogleMapsNamespace | null>(null);
  const mapInstanceRef = useRef<GoogleMapsMapInstance | null>(null);
  const markersRef = useRef<Array<{ setMap: (m: unknown) => void }>>([]);
  const trackOverlaysRef = useRef<GoogleMapsPolylineInstance[]>([]);

  // Subscribe to Google Maps auth/billing failures so SVG fallback activates cleanly
  useEffect(() => {
    return subscribeGoogleMapsAuthFailure(() => {
      setGmapsFailed(true);
      setGmapsReady(false);
    });
  }, []);

  // Load live FIA/Jolpica season race accident/collision DNFs when a specific season is selected
  useEffect(() => {
    if (selectedSeason === "all") return;
    const targetSeason = selectedSeason;

    const cached = seasonDnfCache.get(targetSeason);
    if (cached) {
      let active = true;
      queueMicrotask(() => {
        if (!active) return;
        setSeasonDnfRecords(cached);
        setSeasonDnfLoading(false);
        setSeasonDnfStatus(cached.length > 0 ? "loaded" : "empty");
      });
      return () => {
        active = false;
      };
    }

    const controller = new AbortController();
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      setSeasonDnfLoading(true);
      setSeasonDnfStatus("idle");
    });

    fetch(`/api/f1/accidents?season=${targetSeason}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("API"))))
      .then(
        (payload: { records?: SeasonRaceAccidentRecord[]; source?: string }) => {
          if (!active) return;
          const recs = Array.isArray(payload.records) ? payload.records : [];
          seasonDnfCache.set(targetSeason, recs);
          setSeasonDnfRecords(recs);
          setSeasonDnfStatus(recs.length > 0 ? "loaded" : "empty");
          setSeasonDnfLoading(false);
        }
      )
      .catch(() => {
        if (!active || controller.signal.aborted) return;
        setSeasonDnfRecords([]);
        setSeasonDnfStatus("error");
        setSeasonDnfLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedSeason]);

  // Build archive events from parent filtered incidents + memorial roll
  const archiveEvents = useMemo(
    () => buildArchiveMapEvents(incidents, memorialRoll),
    [incidents, memorialRoll]
  );

  const activeSeasonDnfInput = useMemo(() => {
    if (selectedSeason === "all") {
      return {
        events: [] as AccidentMapEvent[],
        dynamicVenues: new Map(),
      };
    }
    return buildSeasonDnfClustersInput(seasonDnfRecords);
  }, [selectedSeason, seasonDnfRecords]);

  // Combine archive + live season DNF events with season/decade/layer filtering
  const visibleEvents = useMemo(() => {
    const filteredArchive = archiveEvents.filter((ev) => {
      if (selectedSeason !== "all") {
        if (ev.year !== selectedSeason) return false;
      } else if (activeDecade !== "all") {
        if (ev.decade !== activeDecade) return false;
      }

      if (layerMode === "incident" && ev.source !== "incident") return false;
      if (layerMode === "memorial" && ev.source !== "memorial") return false;
      if (layerMode === "season_dnf") return false;
      return true;
    });

    const filteredDnf =
      selectedSeason !== "all" &&
      (layerMode === "all" || layerMode === "season_dnf")
        ? activeSeasonDnfInput.events
        : [];

    return [...filteredArchive, ...filteredDnf];
  }, [
    archiveEvents,
    activeSeasonDnfInput.events,
    selectedSeason,
    activeDecade,
    layerMode,
  ]);

  const clusters = useMemo(
    () =>
      clusterEventsByVenue(visibleEvents, activeSeasonDnfInput.dynamicVenues),
    [visibleEvents, activeSeasonDnfInput.dynamicVenues]
  );

  // External focus (e.g. clicking "지도 보기" on an incident card below) auto-zooms into that circuit
  const isExternalFocusActive =
    Boolean(focusedVenueId) &&
    focusNonce > selectedVenueState.nonce &&
    clusters.some((c) => c.venue.id === focusedVenueId);

  const effectiveVenueId = useMemo(() => {
    if (isExternalFocusActive && focusedVenueId) {
      return focusedVenueId;
    }
    if (
      selectedVenueState.venueId &&
      clusters.some((c) => c.venue.id === selectedVenueState.venueId)
    ) {
      return selectedVenueState.venueId;
    }
    return clusters[0]?.venue.id ?? null;
  }, [clusters, selectedVenueState.venueId, isExternalFocusActive, focusedVenueId]);

  // Zoomed circuit ID: non-null when user clicked a numbered cluster pin, chip, or "Show on Map"
  const zoomedVenueId = useMemo(() => {
    if (isExternalFocusActive && focusedVenueId) {
      return focusedVenueId;
    }
    if (
      selectedVenueState.zoomed &&
      selectedVenueState.venueId &&
      clusters.some((c) => c.venue.id === selectedVenueState.venueId)
    ) {
      return selectedVenueState.venueId;
    }
    return null;
  }, [clusters, selectedVenueState, isExternalFocusActive, focusedVenueId]);

  const activeCluster = useMemo(
    () => clusters.find((c) => c.venue.id === effectiveVenueId) ?? null,
    [clusters, effectiveVenueId]
  );

  const zoomedCluster = useMemo(
    () => (zoomedVenueId ? clusters.find((c) => c.venue.id === zoomedVenueId) ?? null : null),
    [clusters, zoomedVenueId]
  );

  // Individual spread accident spots for the zoomed-in circuit
  const zoomedSpots = useMemo(
    () => (zoomedCluster ? spreadCoincidentAccidentSpots(zoomedCluster.events) : []),
    [zoomedCluster]
  );

  // Active selected accident event inside the zoomed circuit (or active cluster)
  const activeEvent = useMemo(() => {
    const pool = zoomedSpots.length > 0 ? zoomedSpots : activeCluster?.events ?? [];
    if (pool.length === 0) return null;
    if (selectedEventId) {
      const found = pool.find((ev) => ev.id === selectedEventId);
      if (found) return found;
    }
    return pool[0];
  }, [zoomedSpots, activeCluster, selectedEventId]);

  const zoomedTrackPolyline = useMemo(() => {
    if (!zoomedCluster?.venue.polylineId) return null;
    return getCircuitGeoPolyline(zoomedCluster.venue.polylineId);
  }, [zoomedCluster]);

  // Helper to fit all spots + track polyline of a zoomed circuit
  const fitCircuitBounds = (
    gmaps: GoogleMapsNamespace,
    map: GoogleMapsMapInstance,
    cluster: AccidentVenueCluster,
    spots: ReadonlyArray<{ displayLat: number; displayLng: number }>
  ) => {
    const trackPoly = cluster.venue.polylineId
      ? getCircuitGeoPolyline(cluster.venue.polylineId)
      : null;

    const bounds = new gmaps.LatLngBounds();
    let pointCount = 0;

    if (trackPoly) {
      for (const [lat, lng] of trackPoly.coords) {
        bounds.extend({ lat, lng });
        pointCount += 1;
      }
    }
    for (const sp of spots) {
      bounds.extend({ lat: sp.displayLat, lng: sp.displayLng });
      pointCount += 1;
    }

    if (pointCount <= 1) {
      const target = spots[0]
        ? { lat: spots[0].displayLat, lng: spots[0].displayLng }
        : { lat: cluster.venue.lat, lng: cluster.venue.lng };
      map.panTo(target);
      map.setZoom(16);
      return;
    }

    // Check spread: if all points are extremely close (single spot without polyline), set zoom directly
    const lats = spots.map((s) => s.displayLat);
    const lngs = spots.map((s) => s.displayLng);
    const spanLat = Math.max(...lats) - Math.min(...lats);
    const spanLng = Math.max(...lngs) - Math.min(...lngs);

    if (!trackPoly && spanLat < 0.002 && spanLng < 0.002) {
      map.panTo({ lat: cluster.venue.lat, lng: cluster.venue.lng });
      map.setZoom(15);
      return;
    }

    map.fitBounds?.(bounds, { top: 64, right: 32, bottom: 96, left: 32 });
  };

  // Mount Google Maps instance (locked to Satellite hybrid view, no fullscreen/arrows)
  useEffect(() => {
    if (!hasGoogleApiKey || gmapsFailed) return;
    let cancelled = false;

    void loadGoogleMapsJsApi(env.googleMapsApiKey, locale)
      .then((gmaps) => {
        if (cancelled || !mapContainerRef.current) return;
        gmapsApiRef.current = gmaps;

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new gmaps.Map(mapContainerRef.current, {
            center: { lat: 36, lng: 10 },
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
      })
      .catch(() => {
        if (!cancelled) setGmapsFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [hasGoogleApiKey, gmapsFailed, locale]);

  // Draw markers & track polyline for either World Cluster Mode OR Circuit Detail Zoom Mode
  useEffect(() => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (!hasGoogleApiKey || gmapsFailed || !gmapsReady || !gmaps || !map) {
      return;
    }

    for (const marker of markersRef.current) marker.setMap(null);
    markersRef.current = [];
    for (const ov of trackOverlaysRef.current) ov.setMap(null);
    trackOverlaysRef.current = [];

    if (zoomedCluster) {
      // 1) Draw exact circuit track outline when available
      if (zoomedTrackPolyline && zoomedTrackPolyline.coords.length >= 2) {
        const path = zoomedTrackPolyline.coords.map(([lat, lng]) => ({
          lat,
          lng,
        }));
        const casing = new gmaps.Polyline({
          path,
          strokeColor: "#0B0B10",
          strokeOpacity: 0.72,
          strokeWeight: 6,
          zIndex: 10,
          map,
        });
        const centerLine = new gmaps.Polyline({
          path,
          strokeColor: "#FFFFFF",
          strokeOpacity: 0.88,
          strokeWeight: 2.6,
          zIndex: 12,
          map,
        });
        trackOverlaysRef.current.push(casing, centerLine);
      }

      // 2) Draw individual labeled corner pins for EVERY accident at this circuit
      zoomedSpots.forEach((spot) => {
        const isSelected = activeEvent?.id === spot.id;
        const tone = getEventTone(spot);
        const pinLabel = isKo ? spot.shortLabelKo : spot.shortLabelEn;
        const pin = buildSpotPinSvg(pinLabel, tone, isSelected);

        const iconConfig: Record<string, unknown> = { url: pin.url };
        if (gmaps.Size) {
          iconConfig.scaledSize = new gmaps.Size(pin.width, pin.height);
        }
        if (gmaps.Point) {
          iconConfig.anchor = new gmaps.Point(pin.anchorX, pin.anchorY);
        }

        const marker = new gmaps.Marker({
          position: { lat: spot.displayLat, lng: spot.displayLng },
          map,
          title: `${isKo ? spot.spotNameKo : spot.spotNameEn} — ${isKo ? spot.titleKo : spot.titleEn}`,
          zIndex: isSelected ? 400 : 80,
          icon: iconConfig,
        });

        marker.addListener?.("click", () => {
          setSelectedEventId(spot.id);
          dossierScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          map.panTo({ lat: spot.displayLat, lng: spot.displayLng });
          map.setZoom(16);
        });

        markersRef.current.push(marker);
      });
      return;
    }

    // World View: numbered cluster pins for every circuit
    if (clusters.length === 0) return;

    clusters.forEach((cluster) => {
      const isSelected = cluster.venue.id === effectiveVenueId;
      const pinSize = isSelected ? 40 : cluster.events.length >= 5 ? 34 : 28;
      const half = pinSize / 2;

      const iconConfig: Record<string, unknown> = {
        url: buildClusterPinSvg(
          cluster.events.length,
          cluster.pinTone,
          isSelected
        ),
      };
      if (gmaps.Size) iconConfig.scaledSize = new gmaps.Size(pinSize, pinSize);
      if (gmaps.Point) iconConfig.anchor = new gmaps.Point(half, half);

      const marker = new gmaps.Marker({
        position: { lat: cluster.venue.lat, lng: cluster.venue.lng },
        map,
        title: `${isKo ? cluster.venue.nameKo : cluster.venue.nameEn} (${cluster.events.length})`,
        zIndex: isSelected ? 200 : 10 + cluster.events.length,
        icon: iconConfig,
      });

      // Clicking a numbered pin immediately zooms into that circuit and reveals exact corner locations!
      marker.addListener?.("click", () => {
        setSelectedVenueState({
          venueId: cluster.venue.id,
          zoomed: true,
          nonce: focusNonce,
        });
        setSelectedEventId(cluster.events[0]?.id ?? null);
      });

      markersRef.current.push(marker);
    });
    return () => {
      for (const marker of markersRef.current) marker.setMap(null);
      markersRef.current = [];
      for (const ov of trackOverlaysRef.current) ov.setMap(null);
      trackOverlaysRef.current = [];
    };
  }, [
    hasGoogleApiKey,
    gmapsFailed,
    gmapsReady,
    clusters,
    effectiveVenueId,
    zoomedCluster,
    zoomedSpots,
    zoomedTrackPolyline,
    activeEvent?.id,
    focusNonce,
    isKo,
  ]);

  // Refit camera automatically when entering/leaving zoomed circuit mode or changing filters
  useEffect(() => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (!hasGoogleApiKey || gmapsFailed || !gmapsReady || !gmaps || !map) {
      return;
    }

    if (zoomedCluster) {
      fitCircuitBounds(gmaps, map, zoomedCluster, zoomedSpots);
      return;
    }

    if (clusters.length === 0) return;

    const bounds = new gmaps.LatLngBounds();
    for (const c of clusters) {
      bounds.extend({ lat: c.venue.lat, lng: c.venue.lng });
    }

    if (clusters.length === 1) {
      map.panTo({ lat: clusters[0].venue.lat, lng: clusters[0].venue.lng });
      map.setZoom(10);
    } else {
      map.fitBounds?.(bounds, { top: 52, right: 22, bottom: 48, left: 22 });
    }
  }, [
    hasGoogleApiKey,
    gmapsFailed,
    gmapsReady,
    clusters,
    zoomedCluster,
    zoomedSpots,
  ]);

  // Keep map well-framed on orientation / mobile viewport changes
  useEffect(() => {
    if (!gmapsReady || !mapContainerRef.current) return;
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

        if (zoomedCluster) {
          fitCircuitBounds(gmaps, map, zoomedCluster, zoomedSpots);
          return;
        }
        if (clusters.length === 0) return;
        const bounds = new gmaps.LatLngBounds();
        for (const c of clusters) {
          bounds.extend({ lat: c.venue.lat, lng: c.venue.lng });
        }
        if (clusters.length === 1) {
          map.panTo({ lat: clusters[0].venue.lat, lng: clusters[0].venue.lng });
        } else {
          map.fitBounds?.(bounds, { top: 52, right: 22, bottom: 48, left: 22 });
        }
      }, 160);
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [gmapsReady, clusters, zoomedCluster, zoomedSpots]);

  const handleBackToWorld = () => {
    setSelectedVenueState((prev) => ({
      venueId: prev.venueId,
      zoomed: false,
      nonce: focusNonce,
    }));
  };

  const handleEnterCircuitZoom = (
    cluster: AccidentVenueCluster,
    eventId?: string
  ) => {
    setSelectedVenueState({
      venueId: cluster.venue.id,
      zoomed: true,
      nonce: focusNonce,
    });
    setSelectedEventId(eventId ?? cluster.events[0]?.id ?? null);
  };

  const handleFocusExactSpot = (
    cluster: AccidentVenueCluster,
    ev: AccidentMapEvent
  ) => {
    setSelectedVenueState({
      venueId: cluster.venue.id,
      zoomed: true,
      nonce: focusNonce,
    });
    setSelectedEventId(ev.id);
    dossierScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });

    const map = mapInstanceRef.current;
    if (map) {
      const spreadList = spreadCoincidentAccidentSpots(cluster.events);
      const match = spreadList.find((item) => item.id === ev.id);
      const lat = match?.displayLat ?? ev.spotLat;
      const lng = match?.displayLng ?? ev.spotLng;
      map.panTo({ lat, lng });
      map.setZoom(16);
    }
  };

  const handleFitZoomedCircuit = () => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (!gmaps || !map || !zoomedCluster) return;
    fitCircuitBounds(gmaps, map, zoomedCluster, zoomedSpots);
  };

  const totalCountries = useMemo(
    () => new Set(clusters.map((c) => c.venue.countryEn)).size,
    [clusters]
  );

  // SVG Circuit Detail projection (used only when Google Maps is unavailable and user zoomed into a venue)
  const svgCircuitDetail = useMemo(() => {
    if (!zoomedCluster) return null;
    const pts: Array<{ lat: number; lng: number }> = [];
    if (zoomedTrackPolyline) {
      for (const [lat, lng] of zoomedTrackPolyline.coords) {
        pts.push({ lat, lng });
      }
    }
    for (const sp of zoomedSpots) {
      pts.push({ lat: sp.displayLat, lng: sp.displayLng });
    }
    if (pts.length === 0) return null;

    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of pts) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    }

    const latSpan = Math.max(0.004, maxLat - minLat);
    const lngSpan = Math.max(0.006, maxLng - minLng);
    const padLat = latSpan * 0.28;
    const padLng = lngSpan * 0.28;
    const loLat = minLat - padLat;
    const hiLat = maxLat + padLat;
    const loLng = minLng - padLng;
    const hiLng = maxLng + padLng;

    const projectLocal = (lat: number, lng: number) => ({
      x: 80 + ((lng - loLng) / (hiLng - loLng)) * 840,
      y: 60 + ((hiLat - lat) / (hiLat - loLat)) * 340,
    });

    const trackPath =
      zoomedTrackPolyline && zoomedTrackPolyline.coords.length >= 2
        ? zoomedTrackPolyline.coords
            .map(([lat, lng], i) => {
              const { x, y } = projectLocal(lat, lng);
              return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(" ")
        : null;

    const projectedSpots = zoomedSpots.map((sp) => ({
      spot: sp,
      ...projectLocal(sp.displayLat, sp.displayLng),
    }));

    return { trackPath, projectedSpots };
  }, [zoomedCluster, zoomedSpots, zoomedTrackPolyline]);

  const showGoogleCanvas = hasGoogleApiKey && !gmapsFailed;

  return (
    <Card variant="default" className="overflow-hidden p-0">
      {/* Header & Controls */}
      <div className="space-y-3 border-b border-f1-border bg-f1-bg-alt p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold tracking-[0.16em] text-f1-red uppercase">
              {isKo
                ? "ALL-SEASONS INCIDENT GEO-MAP · 1950–2026"
                : "ALL-SEASONS INCIDENT GEO-MAP · 1950–2026"}
            </div>
            <h3 className="mt-0.5 font-display text-base font-black text-f1-text sm:text-lg">
              {isKo
                ? "역대 전 시즌 F1 사고·추모 발생 위치 지도"
                : "Where F1 Accidents Happened Across All Seasons"}
            </h3>
            <p className="mt-0.5 text-xs text-f1-text-secondary">
              {zoomedCluster
                ? isKo
                  ? `📍 ${zoomedCluster.venue.nameKo} 확대 중 · 정확한 사고 코너/지점 ${zoomedSpots.length}곳 표시 (지점 핀 클릭 시 정밀 확대)`
                  : `📍 Zoomed into ${zoomedCluster.venue.nameEn} · ${zoomedSpots.length} exact accident locations (click any spot pin to zoom closer)`
                : selectedSeason === "all"
                  ? isKo
                    ? `1950–2026 전 시즌 · ${clusters.length}개 서킷(${totalCountries}개국) · 총 ${visibleEvents.length}건 · 숫자 핀을 누르면 해당 서킷의 정확한 사고 지점으로 확대됩니다`
                    : `All seasons (1950–2026) · ${clusters.length} circuits across ${totalCountries} countries · ${visibleEvents.length} records · Click any numbered pin to zoom into exact crash spots`
                  : isKo
                    ? `${selectedSeason} 시즌 아카이브 + FIA/Ergast 레이스 사고·충돌 DNF · ${clusters.length}개 서킷 · 총 ${visibleEvents.length}건`
                    : `${selectedSeason} Season archive + FIA/Ergast race crash/collision DNFs · ${clusters.length} circuits · ${visibleEvents.length} records`}
            </p>
          </div>

          {/* Season Picker + World Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 rounded-md border border-f1-border bg-f1-surface px-2.5 py-1.5">
              <span className="font-mono text-[10px] font-bold text-f1-text-muted uppercase">
                {isKo ? "시즌" : "Season"}
              </span>
              <select
                aria-label={isKo ? "시즌 선택" : "Select season"}
                value={selectedSeason === "all" ? "all" : String(selectedSeason)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedVenueState((prev) => ({
                    venueId: prev.venueId,
                    zoomed: false,
                    nonce: focusNonce,
                  }));
                  if (val === "all") {
                    setSelectedSeason("all");
                    if (layerMode === "season_dnf") setLayerMode("all");
                  } else {
                    setSelectedSeason(Number.parseInt(val, 10));
                  }
                }}
                className="cursor-pointer bg-transparent font-mono text-base font-bold text-f1-text focus:outline-none sm:text-xs"
              >
                <option value="all" className="bg-f1-surface text-f1-text">
                  {isKo
                    ? "전체 시즌 (1950–2026)"
                    : "All Seasons (1950–2026)"}
                </option>
                {SEASON_OPTIONS.map((yr) => (
                  <option
                    key={yr}
                    value={String(yr)}
                    className="bg-f1-surface text-f1-text"
                  >
                    {isKo ? `${yr} 시즌 (+레이스 사고 DNF)` : `${yr} (+Race DNFs)`}
                  </option>
                ))}
              </select>
            </label>

            {zoomedCluster ? (
              <button
                type="button"
                onClick={handleBackToWorld}
                className="cursor-pointer rounded-md border border-f1-red bg-f1-red px-2.5 py-1.5 font-mono text-[11px] font-bold text-white transition-opacity hover:opacity-90"
              >
                {isKo ? "← 세계 전체 보기" : "← World View"}
              </button>
            ) : null}
          </div>
        </div>

        {/* Layer Filter Pills & Live Season Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", ko: "전체 레이어", en: "All Layers" },
                { id: "incident", ko: "주요 사고·생존", en: "Major Incidents" },
                { id: "memorial", ko: "추모 명단 (52명)", en: "Memorial Roll (52)" },
                ...(selectedSeason !== "all"
                  ? [
                      {
                        id: "season_dnf" as const,
                        ko: `${selectedSeason} 레이스 사고·충돌 DNF`,
                        en: `${selectedSeason} Race Crash DNFs`,
                      },
                    ]
                  : []),
              ] as const
            ).map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setLayerMode(layer.id)}
                className={cn(
                  "cursor-pointer rounded-md border px-2.5 py-1 font-display text-[11px] font-bold transition-colors",
                  layerMode === layer.id
                    ? "border-f1-red bg-f1-red text-white"
                    : "border-f1-border bg-f1-surface text-f1-text-secondary hover:text-f1-text"
                )}
              >
                {isKo ? layer.ko : layer.en}
              </button>
            ))}
          </div>

          {selectedSeason !== "all" ? (
            <div className="font-mono text-[11px] text-f1-text-muted">
              {seasonDnfLoading
                ? isKo
                  ? `⏳ ${selectedSeason} 시즌 레이스 사고 데이터 불러오는 중...`
                  : `⏳ Loading ${selectedSeason} race crash records...`
                : seasonDnfStatus === "loaded"
                  ? isKo
                    ? `✓ ${selectedSeason} 시즌 레이스 사고·충돌 ${seasonDnfRecords.length}건 로드 완료`
                    : `✓ Loaded ${seasonDnfRecords.length} race crash/collision DNFs for ${selectedSeason}`
                  : seasonDnfStatus === "empty"
                    ? isKo
                      ? `${selectedSeason} 시즌 레이스 사고 DNF 기록 없음`
                      : `No race crash DNF records returned for ${selectedSeason}`
                    : seasonDnfStatus === "error"
                      ? isKo
                        ? "실시간 API 응답 지연 — 아카이브 기록만 표시 중"
                        : "Live API unavailable — showing archive records"
                      : null}
            </div>
          ) : (
            <div className="font-mono text-[10px] text-f1-text-muted">
              {isKo
                ? "💡 지도의 숫자 핀을 클릭하면 해당 서킷으로 확대되어 정확한 사고 지점을 보여줍니다"
                : "💡 Click any numbered pin to zoom into the circuit and inspect exact crash corners"}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Interactive Map + Selected Venue Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr]">
        {/* Map Column */}
        <div className="relative flex flex-col border-b border-f1-border bg-[#0B0B10] lg:border-r lg:border-b-0">
          <div className="relative min-h-[400px] w-full flex-1 sm:min-h-[480px]">
            {showGoogleCanvas ? (
              <>
                <div ref={mapContainerRef} className="absolute inset-0 h-full w-full" />
                {!gmapsReady ? (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0B0B10]/85 font-mono text-xs text-zinc-300">
                    {isKo
                      ? "Google 위성 지도에 전 시즌 사고 위치를 불러오는 중..."
                      : "Loading satellite map incident pins..."}
                  </div>
                ) : null}
              </>
            ) : zoomedCluster && svgCircuitDetail ? (
              /* Interactive SVG Circuit Detail Zoom Fallback */
              <div className="absolute inset-0 h-full w-full overflow-hidden bg-[#0B0E17]">
                <svg
                  viewBox="0 0 1000 480"
                  className="h-full w-full"
                  role="img"
                  aria-label={
                    isKo
                      ? `${zoomedCluster.venue.nameKo} 사고 지점 확대 지도`
                      : `${zoomedCluster.venue.nameEn} exact accident spots map`
                  }
                >
                  <rect width="1000" height="480" fill="#0B1320" />
                  {[120, 240, 360].map((y) => (
                    <line
                      key={`gy-${y}`}
                      x1={0}
                      y1={y}
                      x2={1000}
                      y2={y}
                      stroke="#1E293B"
                      strokeWidth="0.6"
                      strokeDasharray="3 4"
                    />
                  ))}
                  {[200, 400, 600, 800].map((x) => (
                    <line
                      key={`gx-${x}`}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={480}
                      stroke="#1E293B"
                      strokeWidth="0.6"
                      strokeDasharray="3 4"
                    />
                  ))}

                  {svgCircuitDetail.trackPath ? (
                    <>
                      <path
                        d={svgCircuitDetail.trackPath}
                        fill="none"
                        stroke="#05070C"
                        strokeWidth="12"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                      <path
                        d={svgCircuitDetail.trackPath}
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="4"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        strokeOpacity="0.88"
                      />
                    </>
                  ) : null}

                  {svgCircuitDetail.projectedSpots.map(({ spot, x, y }) => {
                    const isSelected = activeEvent?.id === spot.id;
                    const tone = PIN_TONE_COLORS[getEventTone(spot)];
                    const shortLabel = isKo
                      ? spot.shortLabelKo
                      : spot.shortLabelEn;
                    const labelPillW = Math.max(
                      84,
                      estimateSvgLabelWidth(shortLabel, 10) + 24
                    );
                    return (
                      <g
                        key={spot.id}
                        transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                        className="cursor-pointer"
                        onClick={() => setSelectedEventId(spot.id)}
                      >
                        <title>
                          {`${isKo ? spot.spotNameKo : spot.spotNameEn} — ${isKo ? spot.titleKo : spot.titleEn}`}
                        </title>
                        {isSelected ? (
                          <circle
                            r={16}
                            fill={tone.fill}
                            fillOpacity="0.28"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                        ) : null}
                        <circle
                          r={isSelected ? 9 : 6.5}
                          fill={tone.fill}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <rect
                          x={-(labelPillW / 2)}
                          y={-35}
                          width={labelPillW}
                          height={22}
                          rx={11}
                          fill={isSelected ? tone.fill : "#0F172A"}
                          stroke={isSelected ? "#FFFFFF" : tone.fill}
                          strokeWidth="1.4"
                        />
                        <text
                          y={-23.5}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="800"
                          fontFamily="system-ui, sans-serif"
                        >
                          {shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              /* Interactive SVG World Map Fallback */
              <div className="absolute inset-0 h-full w-full overflow-hidden bg-[#0B0E17]">
                <svg
                  viewBox="0 0 1000 480"
                  className="h-full w-full"
                  role="img"
                  aria-label={
                    isKo
                      ? "F1 전 시즌 사고 위치 세계 지도"
                      : "F1 All-Seasons Accident Locations World Map"
                  }
                >
                  <defs>
                    <radialGradient id="acc-map-bg" cx="50%" cy="42%" r="68%">
                      <stop offset="0%" stopColor="#141B2D" />
                      <stop offset="100%" stopColor="#090C14" />
                    </radialGradient>
                  </defs>
                  <rect width="1000" height="480" fill="url(#acc-map-bg)" />

                  {[120, 240, 360].map((y) => (
                    <line
                      key={`lat-${y}`}
                      x1={0}
                      y1={y}
                      x2={1000}
                      y2={y}
                      stroke="#1E293B"
                      strokeWidth="0.6"
                      strokeDasharray="3 4"
                    />
                  ))}
                  {[200, 400, 600, 800].map((x) => (
                    <line
                      key={`lon-${x}`}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={480}
                      stroke="#1E293B"
                      strokeWidth="0.6"
                      strokeDasharray="3 4"
                    />
                  ))}

                  {WORLD_LAND_PATHS.map((d, idx) => (
                    <path
                      key={`land-${idx}`}
                      d={d}
                      fill="#1C2436"
                      stroke="#334155"
                      strokeWidth="0.9"
                    />
                  ))}

                  {clusters.map((cluster) => {
                    const { x, y } = projectWorld(
                      cluster.venue.lat,
                      cluster.venue.lng
                    );
                    const isSelected = cluster.venue.id === effectiveVenueId;
                    const tone = PIN_TONE_COLORS[cluster.pinTone];
                    const r = isSelected
                      ? 12
                      : cluster.events.length >= 5
                        ? 10
                        : 8;
                    const textColor =
                      cluster.pinTone === "title_collision"
                        ? "#111827"
                        : "#FFFFFF";
                    return (
                      <g
                        key={cluster.venue.id}
                        transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                        className="cursor-pointer"
                        onClick={() => handleEnterCircuitZoom(cluster)}
                      >
                        <title>
                          {`${isKo ? cluster.venue.nameKo : cluster.venue.nameEn} (${cluster.events.length})`}
                        </title>
                        {isSelected ? (
                          <circle
                            r={r + 5}
                            fill="none"
                            stroke={tone.fill}
                            strokeWidth="2.2"
                            strokeOpacity="0.65"
                          />
                        ) : null}
                        <circle
                          r={r}
                          fill={tone.fill}
                          stroke={tone.stroke}
                          strokeWidth={isSelected ? "2" : "1.3"}
                        />
                        <text
                          y="0.5"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={textColor}
                          fontSize={isSelected ? "9.5" : "8"}
                          fontWeight="800"
                          fontFamily="system-ui, sans-serif"
                        >
                          {cluster.events.length}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            {/* On-Map Top-Left Navigation HUD when zoomed into a circuit */}
            {zoomedCluster ? (
              <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleBackToWorld}
                    className="cursor-pointer rounded-md border border-white/25 bg-[#0B0E17]/90 px-2.5 py-1.5 font-mono text-[11px] font-bold text-white shadow-md backdrop-blur transition-colors hover:border-f1-red hover:bg-f1-red"
                  >
                    {isKo ? "← 세계 지도 (숫자 핀)" : "← World Pins"}
                  </button>
                  <span className="rounded-md border border-white/15 bg-[#0B0E17]/88 px-2.5 py-1.5 font-display text-[11px] font-black text-white shadow-md backdrop-blur">
                    📍{" "}
                    {isKo
                      ? zoomedCluster.venue.nameKo
                      : zoomedCluster.venue.nameEn}{" "}
                    <span className="font-mono text-f1-red">
                      ({zoomedSpots.length})
                    </span>
                  </span>
                </div>

                {showGoogleCanvas && gmapsReady ? (
                  <button
                    type="button"
                    onClick={handleFitZoomedCircuit}
                    className="pointer-events-auto cursor-pointer rounded-md border border-white/20 bg-[#0B0E17]/88 px-2.5 py-1.5 font-mono text-[10px] font-bold text-zinc-200 shadow-md backdrop-blur transition-colors hover:border-f1-red hover:text-white"
                  >
                    {isKo ? "서킷 전체 맞춤" : "Fit Circuit"}
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* On-Map Bottom Exact-Location Callout Banner when zoomed in */}
            {zoomedCluster && activeEvent ? (
              <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20">
                <div className="pointer-events-auto flex flex-col gap-1.5 rounded-lg border border-white/20 bg-[#0B0E17]/92 p-3 text-white shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-f1-red px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                        {activeEvent.isExactCorner
                          ? isKo
                            ? "🎯 정확한 사고 지점"
                            : "🎯 EXACT CRASH SPOT"
                          : isKo
                            ? "📍 서킷 발생 위치"
                            : "📍 CIRCUIT LOCATION"}
                      </span>
                      <span className="break-words whitespace-normal font-mono text-[11px] font-bold text-amber-300">
                        {isKo ? activeEvent.spotNameKo : activeEvent.spotNameEn}
                      </span>
                    </div>
                    <div className="mt-1 break-words whitespace-normal font-display text-xs leading-snug font-black text-white">
                      [{activeEvent.date}]{" "}
                      {isKo ? activeEvent.titleKo : activeEvent.titleEn}
                    </div>
                    <div className="mt-0.5 break-words whitespace-normal font-mono text-[10px] leading-relaxed text-zinc-300">
                      GPS {activeEvent.spotLat.toFixed(4)}°,{" "}
                      {activeEvent.spotLng.toFixed(4)}° ·{" "}
                      {isKo ? activeEvent.subtitleKo : activeEvent.subtitleEn}
                    </div>
                  </div>

                  {showGoogleCanvas && gmapsReady ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleFocusExactSpot(zoomedCluster, activeEvent)
                      }
                      className="shrink-0 cursor-pointer rounded-md border border-f1-red bg-f1-red/20 px-2.5 py-1.5 font-mono text-[10px] font-bold text-white transition-colors hover:bg-f1-red"
                    >
                      {isKo ? "이 지점 확대 +" : "Zoom Spot +"}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          {/* Legend Strip */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/10 bg-[#10131C] px-3.5 py-2 text-[10px] text-zinc-300">
            {(
              [
                "fatality",
                "turning_point",
                "title_collision",
                "survival",
                ...(selectedSeason !== "all" ? (["dnf"] as const) : []),
              ] as const
            ).map((toneKey) => {
              const t = PIN_TONE_COLORS[toneKey];
              return (
                <span key={toneKey} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/60"
                    style={{ backgroundColor: t.fill }}
                  />
                  <span>{isKo ? t.labelKo : t.labelEn}</span>
                </span>
              );
            })}
            <span className="ml-auto font-mono text-[10px] text-zinc-400">
              {zoomedCluster
                ? isKo
                  ? "라벨 핀 클릭 = 정확한 코너 정밀 확대"
                  : "Click spot pin = zoom to exact corner"
                : isKo
                  ? "숫자 핀 클릭 = 서킷 사고 지점 확대"
                  : "Click number pin = zoom into crash spots"}
            </span>
          </div>
        </div>

        {/* Selected Venue Dossier Column */}
        <div className="flex max-h-[640px] flex-col bg-f1-surface">
          {activeCluster ? (
            <>
              <div className="border-b border-f1-border bg-f1-bg-alt p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold tracking-wider text-f1-red uppercase">
                      {isKo
                        ? activeCluster.venue.countryKo
                        : activeCluster.venue.countryEn}{" "}
                      ·{" "}
                      {activeCluster.minYear === activeCluster.maxYear
                        ? activeCluster.minYear
                        : `${activeCluster.minYear}–${activeCluster.maxYear}`}
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-black text-f1-text">
                      {isKo
                        ? activeCluster.venue.nameKo
                        : activeCluster.venue.nameEn}
                    </h4>
                    <div className="mt-1 font-mono text-[10px] text-f1-text-muted">
                      GPS {activeCluster.venue.lat.toFixed(4)}°,{" "}
                      {activeCluster.venue.lng.toFixed(4)}°
                    </div>
                  </div>

                  {zoomedCluster?.venue.id === activeCluster.venue.id ? (
                    <button
                      type="button"
                      onClick={handleBackToWorld}
                      className="shrink-0 cursor-pointer rounded-md border border-f1-border bg-f1-surface px-2.5 py-1 font-mono text-[10px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
                    >
                      {isKo ? "세계 지도" : "World Map"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnterCircuitZoom(activeCluster)}
                      className="shrink-0 cursor-pointer rounded-md border border-f1-red bg-f1-red px-2.5 py-1 font-mono text-[10px] font-bold text-white transition-opacity hover:opacity-90"
                    >
                      {isKo ? "사고 지점 확대 +" : "Inspect Spots +"}
                    </button>
                  )}
                </div>

                {/* Venue Counts */}
                <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span className="rounded border border-f1-border bg-f1-surface px-2 py-0.5 font-bold text-f1-text">
                    {isKo
                      ? `총 ${activeCluster.events.length}건`
                      : `${activeCluster.events.length} Total`}
                  </span>
                  {activeCluster.incidentCount > 0 ? (
                    <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                      {isKo
                        ? `주요 사고 ${activeCluster.incidentCount}`
                        : `Major ${activeCluster.incidentCount}`}
                    </span>
                  ) : null}
                  {activeCluster.memorialCount > 0 ? (
                    <span className="rounded border border-f1-red/35 bg-f1-red/10 px-2 py-0.5 font-bold text-f1-red">
                      {isKo
                        ? `추모 ${activeCluster.memorialCount}명`
                        : `Memorial ${activeCluster.memorialCount}`}
                    </span>
                  ) : null}
                  {activeCluster.seasonDnfCount > 0 ? (
                    <span className="rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 font-bold text-sky-700 dark:text-sky-300">
                      {isKo
                        ? `레이스 DNF ${activeCluster.seasonDnfCount}`
                        : `Race DNF ${activeCluster.seasonDnfCount}`}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Scrollable Dossier Content: Selected Spot Video + Chronological Incident List */}
              <div ref={dossierScrollRef} className="flex-1 overflow-y-auto">
                {activeEvent ? (
                  <AccidentSpotVideoCard
                    key={activeEvent.id}
                    event={activeEvent}
                    circuitNameEn={activeCluster.venue.nameEn}
                  />
                ) : null}

                <div className="divide-y divide-f1-border">
                {activeCluster.events.map((ev) => {
                  const badge = getEventBadge(ev, isKo);
                  const isSpotActive =
                    zoomedCluster?.venue.id === activeCluster.venue.id &&
                    activeEvent?.id === ev.id;
                  return (
                    <div
                      key={ev.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleFocusExactSpot(activeCluster, ev)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleFocusExactSpot(activeCluster, ev);
                        }
                      }}
                      className={cn(
                        "cursor-pointer space-y-1.5 p-3.5 transition-colors hover:bg-f1-surface-hover",
                        isSpotActive
                          ? "border-l-4 border-l-f1-red bg-f1-red/5"
                          : ""
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-black text-f1-red">
                            {ev.date}
                          </span>
                          <span
                            className={cn(
                              "rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold",
                              badge.cls
                            )}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {ev.gForce ? (
                            <span className="rounded bg-f1-red/12 px-1.5 py-0.5 font-mono text-[10px] font-black text-f1-red">
                              ⚡ {ev.gForce}
                            </span>
                          ) : null}
                          <span className="font-mono text-[10px] font-bold text-f1-red">
                            {isKo ? "위치 확대 ↗" : "Pin ↗"}
                          </span>
                        </div>
                      </div>

                      <div className="font-display text-xs font-black text-f1-text">
                        {isKo ? ev.titleKo : ev.titleEn}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="rounded bg-amber-500/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          🎯 {isKo ? ev.spotNameKo : ev.spotNameEn}
                        </span>
                      </div>

                      <div className="text-[11px] text-f1-text-muted">
                        {isKo ? ev.subtitleKo : ev.subtitleEn}
                      </div>

                      {ev.detailKo || ev.detailEn ? (
                        <p className="text-[11px] leading-relaxed text-f1-text-secondary">
                          {isKo ? ev.detailKo : ev.detailEn}
                        </p>
                      ) : null}

                      {ev.safetyLegacyKo || ev.safetyLegacyEn ? (
                        <div className="rounded border border-f1-border bg-f1-bg-alt px-2.5 py-1.5 text-[11px] leading-relaxed text-f1-text">
                          <span className="font-bold text-f1-red">
                            🛡️ {isKo ? "안전 유산: " : "Safety Legacy: "}
                          </span>
                          {isKo ? ev.safetyLegacyKo : ev.safetyLegacyEn}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center p-6 text-center text-xs text-f1-text-muted">
              <p>
                {isKo
                  ? "현재 필터 조건에 해당하는 사고 기록이 없습니다."
                  : "No mapped accident records match the current filters."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quick-Jump Top Venues Strip */}
      {clusters.length > 0 ? (
        <div className="border-t border-f1-border bg-f1-bg-alt px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
              {isKo
                ? `서킷별 바로가기 (${clusters.length}개 서킷 · 클릭 시 사고 지점 확대)`
                : `Quick Jump by Circuit (${clusters.length} venues · click to zoom into crash spots)`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {clusters.map((cluster) => {
              const isSelected = cluster.venue.id === effectiveVenueId;
              const tone = PIN_TONE_COLORS[cluster.pinTone];
              return (
                <button
                  key={cluster.venue.id}
                  type="button"
                  onClick={() => handleEnterCircuitZoom(cluster)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    isSelected
                      ? "border-f1-red bg-f1-red text-white"
                      : "border-f1-border bg-f1-surface text-f1-text-secondary hover:border-f1-red/60 hover:text-f1-text"
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: isSelected ? "#FFFFFF" : tone.fill,
                    }}
                  />
                  <span>
                    {isKo ? cluster.venue.nameKo : cluster.venue.nameEn}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 font-mono text-[10px] font-bold",
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-f1-bg-alt text-f1-text"
                    )}
                  >
                    {cluster.events.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
