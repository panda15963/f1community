"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/common/Card";
import { env } from "@/config/env";
import {
  loadGoogleMapsJsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsMapInstance,
  type GoogleMapsNamespace,
} from "@/lib/maps/googleMapsLoader";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import {
  buildArchiveMapEvents,
  buildSeasonDnfClustersInput,
  clusterEventsByVenue,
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
    nonce: number;
  }>({ venueId: null, nonce: 0 });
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
  const gmapsApiRef = useRef<GoogleMapsNamespace | null>(null);
  const mapInstanceRef = useRef<GoogleMapsMapInstance | null>(null);
  const markersRef = useRef<Array<{ setMap: (m: unknown) => void }>>([]);
  const lastPannedNonceRef = useRef<number>(0);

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

  // Determine the active selected venue cluster safely (pure state + external focus)
  const effectiveVenueId = useMemo(() => {
    if (
      focusedVenueId &&
      focusNonce > selectedVenueState.nonce &&
      clusters.some((c) => c.venue.id === focusedVenueId)
    ) {
      return focusedVenueId;
    }
    if (
      selectedVenueState.venueId &&
      clusters.some((c) => c.venue.id === selectedVenueState.venueId)
    ) {
      return selectedVenueState.venueId;
    }
    return clusters[0]?.venue.id ?? null;
  }, [clusters, selectedVenueState, focusedVenueId, focusNonce]);

  const activeCluster = useMemo(
    () => clusters.find((c) => c.venue.id === effectiveVenueId) ?? null,
    [clusters, effectiveVenueId]
  );

  // Pan & zoom Google Maps when an external "Show on Map" jump is triggered
  useEffect(() => {
    if (!focusedVenueId || focusNonce === 0 || focusNonce === lastPannedNonceRef.current) {
      return;
    }
    const match = clusters.find((c) => c.venue.id === focusedVenueId);
    if (!match) return;
    lastPannedNonceRef.current = focusNonce;

    const map = mapInstanceRef.current;
    if (map) {
      map.panTo({ lat: match.venue.lat, lng: match.venue.lng });
      map.setZoom(11);
    }
  }, [focusedVenueId, focusNonce, clusters]);

  // Mount & configure Google Maps instance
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
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
            cameraControl: false,
            rotateControl: false,
            keyboardShortcuts: false,
            zoomControl: true,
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

  // Draw / refresh cluster pins & fit bounds when clusters change
  useEffect(() => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (!hasGoogleApiKey || gmapsFailed || !gmapsReady || !gmaps || !map) {
      return;
    }

    for (const marker of markersRef.current) marker.setMap(null);
    markersRef.current = [];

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

      marker.addListener?.("click", () => {
        setSelectedVenueState({ venueId: cluster.venue.id, nonce: focusNonce });
      });

      markersRef.current.push(marker);
    });
  }, [
    hasGoogleApiKey,
    gmapsFailed,
    gmapsReady,
    clusters,
    effectiveVenueId,
    focusNonce,
    isKo,
  ]);

  // Fit bounds cleanly when clusters change (season, decade, layer, or search filter)
  useEffect(() => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (
      !hasGoogleApiKey ||
      gmapsFailed ||
      !gmapsReady ||
      !gmaps ||
      !map ||
      clusters.length === 0
    ) {
      return;
    }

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
  }, [hasGoogleApiKey, gmapsFailed, gmapsReady, clusters]);

  // Keep Google Map pins well-framed on orientation / mobile viewport changes
  useEffect(() => {
    if (!gmapsReady || !mapContainerRef.current || clusters.length === 0) return;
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
  }, [gmapsReady, clusters]);

  const handleFitAll = () => {
    const gmaps = gmapsApiRef.current;
    const map = mapInstanceRef.current;
    if (!gmaps || !map || clusters.length === 0) return;

    const bounds = new gmaps.LatLngBounds();
    for (const c of clusters) {
      bounds.extend({ lat: c.venue.lat, lng: c.venue.lng });
    }
    map.fitBounds?.(bounds, { top: 52, right: 22, bottom: 48, left: 22 });
  };

  const handleFocusVenue = (cluster: AccidentVenueCluster, zoomLevel = 11) => {
    setSelectedVenueState({ venueId: cluster.venue.id, nonce: focusNonce });
    const map = mapInstanceRef.current;
    if (map) {
      map.panTo({ lat: cluster.venue.lat, lng: cluster.venue.lng });
      map.setZoom(zoomLevel);
    }
  };

  const totalCountries = useMemo(
    () => new Set(clusters.map((c) => c.venue.countryEn)).size,
    [clusters]
  );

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
              {selectedSeason === "all"
                ? isKo
                  ? `1950–2026 전 시즌 아카이브 · ${clusters.length}개 서킷(${totalCountries}개국) · 총 ${visibleEvents.length}건 기록 표시 중`
                  : `All-seasons archive (1950–2026) · ${clusters.length} circuits across ${totalCountries} countries · ${visibleEvents.length} mapped records`
                : isKo
                  ? `${selectedSeason} 시즌 아카이브 + FIA/Ergast 레이스 사고·충돌 DNF · ${clusters.length}개 서킷 · 총 ${visibleEvents.length}건`
                  : `${selectedSeason} Season archive + FIA/Ergast race crash/collision DNFs · ${clusters.length} circuits · ${visibleEvents.length} records`}
            </p>
          </div>

          {/* Season Picker + Map Mode */}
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

            {showGoogleCanvas && gmapsReady ? (
              <button
                type="button"
                onClick={handleFitAll}
                className="cursor-pointer rounded-md border border-f1-border bg-f1-surface px-2.5 py-1.5 font-mono text-[11px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
              >
                {isKo ? "전체 보기" : "Fit World"}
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
                ? "💡 특정 연도를 선택하면 해당 시즌 레이스 충돌·사고 DNF까지 지도에 함께 표시됩니다"
                : "💡 Pick any year to also load live FIA/Ergast race crash & collision DNFs"}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Interactive Map + Selected Venue Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr]">
        {/* Map Column */}
        <div className="relative border-b border-f1-border bg-[#0B0B10] lg:border-r lg:border-b-0">
          {showGoogleCanvas ? (
            <div className="relative h-[380px] w-full sm:h-[460px]">
              <div ref={mapContainerRef} className="h-full w-full" />
              {!gmapsReady ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0B0B10]/85 font-mono text-xs text-zinc-300">
                  {isKo
                    ? "Google 지도에 전 시즌 사고 위치를 불러오는 중..."
                    : "Loading Google Maps incident pins..."}
                </div>
              ) : null}
            </div>
          ) : (
            /* Interactive SVG World Map Fallback */
            <div className="relative h-[380px] w-full overflow-hidden bg-[#0B0E17] sm:h-[460px]">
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

                {/* Subtle graticule */}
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

                {/* Continents */}
                {WORLD_LAND_PATHS.map((d, idx) => (
                  <path
                    key={`land-${idx}`}
                    d={d}
                    fill="#1C2436"
                    stroke="#334155"
                    strokeWidth="0.9"
                  />
                ))}

                {/* Venue Pins */}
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
                      onClick={() =>
                        setSelectedVenueState({
                          venueId: cluster.venue.id,
                          nonce: focusNonce,
                        })
                      }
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
              {isKo ? "핀 숫자 = 해당 서킷 기록 수" : "Badge = Records at venue"}
            </span>
          </div>
        </div>

        {/* Selected Venue Dossier Column */}
        <div className="flex max-h-[500px] flex-col bg-f1-surface">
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

                  {showGoogleCanvas && gmapsReady ? (
                    <button
                      type="button"
                      onClick={() => handleFocusVenue(activeCluster, 13)}
                      className="shrink-0 cursor-pointer rounded-md border border-f1-border bg-f1-surface px-2.5 py-1 font-mono text-[10px] font-bold text-f1-text transition-colors hover:border-f1-red hover:text-f1-red"
                    >
                      {isKo ? "서킷 확대 +" : "Zoom In +"}
                    </button>
                  ) : null}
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

              {/* Chronological Incident List at Venue */}
              <div className="flex-1 divide-y divide-f1-border overflow-y-auto">
                {activeCluster.events.map((ev) => {
                  const badge = getEventBadge(ev, isKo);
                  return (
                    <div key={ev.id} className="space-y-1.5 p-3.5">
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
                        {ev.gForce ? (
                          <span className="rounded bg-f1-red/12 px-1.5 py-0.5 font-mono text-[10px] font-black text-f1-red">
                            ⚡ {ev.gForce}
                          </span>
                        ) : null}
                      </div>

                      <div className="font-display text-xs font-black text-f1-text">
                        {isKo ? ev.titleKo : ev.titleEn}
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
                ? `서킷별 바로가기 (${clusters.length}개 서킷)`
                : `Quick Jump by Circuit (${clusters.length} venues)`}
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
                  onClick={() => handleFocusVenue(cluster, 11)}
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
