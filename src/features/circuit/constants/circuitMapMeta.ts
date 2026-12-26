import type { CircuitGeoPolyline } from "./circuitGeoPolylines";
import { getCircuitTrackSpec } from "./trackPaths";

export interface GeoLatLng {
  lat: number;
  lng: number;
}

export type CircuitTrackType = "permanent" | "street" | "hybrid";
export type CircuitDirection = "cw" | "ccw" | "figure8";

export interface CircuitIdentityMeta {
  code: string;
  trackType: CircuitTrackType;
  trackTypeLabelKo: string;
  trackTypeLabelEn: string;
  trackTypeColor: string;
  direction: CircuitDirection;
  directionLabelKo: string;
  directionLabelEn: string;
  nightRace: boolean;
}

const CIRCUIT_IDENTITY_MAP: Record<
  string,
  {
    code: string;
    trackType: CircuitTrackType;
    direction: CircuitDirection;
    nightRace?: boolean;
  }
> = {
  bahrain: { code: "BHR", trackType: "permanent", direction: "cw", nightRace: true },
  jeddah: { code: "JED", trackType: "street", direction: "ccw", nightRace: true },
  "albert-park": { code: "MEL", trackType: "hybrid", direction: "cw" },
  suzuka: { code: "SUZ", trackType: "permanent", direction: "figure8" },
  shanghai: { code: "SHA", trackType: "permanent", direction: "cw" },
  miami: { code: "MIA", trackType: "hybrid", direction: "ccw" },
  montreal: { code: "MTL", trackType: "hybrid", direction: "cw" },
  monaco: { code: "MON", trackType: "street", direction: "cw" },
  portimao: { code: "POR", trackType: "permanent", direction: "cw" },
  silverstone: { code: "SIL", trackType: "permanent", direction: "cw" },
  spielberg: { code: "RBR", trackType: "permanent", direction: "cw" },
  spa: { code: "SPA", trackType: "permanent", direction: "cw" },
  hungaroring: { code: "HUN", trackType: "permanent", direction: "cw" },
  monza: { code: "MNZ", trackType: "permanent", direction: "cw" },
  madrid: { code: "MAD", trackType: "hybrid", direction: "cw" },
  baku: { code: "BAK", trackType: "street", direction: "ccw" },
  istanbul: { code: "IST", trackType: "permanent", direction: "ccw" },
  singapore: { code: "SIN", trackType: "street", direction: "ccw", nightRace: true },
  cota: { code: "AUS", trackType: "permanent", direction: "ccw" },
  "mexico-city": { code: "MEX", trackType: "permanent", direction: "cw" },
  interlagos: { code: "SAO", trackType: "permanent", direction: "ccw" },
  "las-vegas": { code: "LAS", trackType: "street", direction: "ccw", nightRace: true },
  lusail: { code: "LUS", trackType: "permanent", direction: "cw", nightRace: true },
  "yas-marina": { code: "YAS", trackType: "permanent", direction: "ccw", nightRace: true },
  barcelona: { code: "BCN", trackType: "permanent", direction: "cw" },
  imola: { code: "IMO", trackType: "permanent", direction: "ccw" },
  zandvoort: { code: "ZAN", trackType: "permanent", direction: "cw" },
};

const TRACK_TYPE_META: Record<
  CircuitTrackType,
  { ko: string; en: string; color: string }
> = {
  permanent: { ko: "상설 서킷", en: "PERMANENT", color: "#E10600" },
  street: { ko: "시가지 서킷", en: "STREET", color: "#F59E0B" },
  hybrid: { ko: "하이브리드 서킷", en: "HYBRID", color: "#06B6D4" },
};

const DIRECTION_META: Record<CircuitDirection, { ko: string; en: string }> = {
  cw: { ko: "시계 방향", en: "CW" },
  ccw: { ko: "반시계 방향", en: "CCW" },
  figure8: { ko: "8자형 서킷", en: "FIGURE-8" },
};

export function getCircuitIdentityMeta(
  circuitId: string,
  country?: string,
  circuitName?: string
): CircuitIdentityMeta {
  const entry = CIRCUIT_IDENTITY_MAP[circuitId];
  const fallbackCode = (
    country?.replace(/[^A-Za-z]/g, "") ||
    circuitId.replace(/[^A-Za-z]/g, "") ||
    circuitName?.replace(/[^A-Za-z]/g, "") ||
    "GP"
  )
    .toUpperCase()
    .slice(0, 3);

  const trackType: CircuitTrackType =
    entry?.trackType ??
    (/street|city|corniche|strip|marina bay|monte carlo/i.test(
      circuitName ?? ""
    )
      ? "street"
      : "permanent");
  const direction: CircuitDirection = entry?.direction ?? "cw";

  return {
    code: entry?.code ?? fallbackCode,
    trackType,
    trackTypeLabelKo: TRACK_TYPE_META[trackType].ko,
    trackTypeLabelEn: TRACK_TYPE_META[trackType].en,
    trackTypeColor: TRACK_TYPE_META[trackType].color,
    direction,
    directionLabelKo: DIRECTION_META[direction].ko,
    directionLabelEn: DIRECTION_META[direction].en,
    nightRace: Boolean(entry?.nightRace),
  };
}

export interface CircuitDrsZone {
  id: string;
  label: string;
  path: GeoLatLng[];
  midpoint: GeoLatLng;
}

export interface CircuitCornerPoint {
  id: string;
  label: string;
  title: string;
  position: GeoLatLng;
}

export interface CircuitSectorGeometry {
  s1: GeoLatLng[];
  s2: GeoLatLng[];
  s3: GeoLatLng[];
  totalDist: number;
  pointAtFraction: (fraction: number) => {
    position: GeoLatLng;
    headingDeg: number;
    sector: "s1" | "s2" | "s3";
  };
  drsZones: CircuitDrsZone[];
  corners: CircuitCornerPoint[];
}

export const SECTOR_COLORS = {
  s1: "#E10600",
  s2: "#06B6D4",
  s3: "#F59E0B",
  drs: "#22C55E",
} as const;

export function buildCheckeredStartDataUrl(angleDeg: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="-16 -16 32 32"><g transform="rotate(${angleDeg})"><rect x="-4" y="-11" width="8" height="22" rx="1.5" fill="#0B0B10" stroke="#FFFFFF" stroke-width="1.4"/><rect x="-3" y="-10" width="3" height="3.3" fill="#FFFFFF"/><rect x="0" y="-6.7" width="3" height="3.3" fill="#FFFFFF"/><rect x="-3" y="-3.4" width="3" height="3.4" fill="#FFFFFF"/><rect x="0" y="0" width="3" height="3.4" fill="#FFFFFF"/><rect x="-3" y="3.4" width="3" height="3.3" fill="#FFFFFF"/><rect x="0" y="6.7" width="3" height="3.3" fill="#FFFFFF"/></g></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildSectorBadgeDataUrl(color: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#0B0B10" stroke="${color}" stroke-width="2.2"/><text x="12" y="15.2" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="8.5" font-weight="900">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildDrsBadgeDataUrl(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="20" viewBox="0 0 44 20"><rect x="1" y="1" width="42" height="18" rx="5" fill="#052E16" fill-opacity="0.95" stroke="#22C55E" stroke-width="1.5"/><text x="22" y="13.2" text-anchor="middle" fill="#86EFAC" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="8.5" font-weight="900">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildCornerBadgeDataUrl(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="20" viewBox="0 0 28 20"><rect x="1" y="1" width="26" height="18" rx="9" fill="#0B0B10" fill-opacity="0.92" stroke="#E4E4E7" stroke-width="1.4"/><text x="14" y="13.2" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="8.5" font-weight="900">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildCircuitLogoMarkerDataUrl(
  code: string,
  accentColor = "#E10600"
): string {
  const safeCode = code.slice(0, 4).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="24" viewBox="0 0 52 24"><rect x="1" y="1" width="50" height="22" rx="11" fill="#0B0B10" fill-opacity="0.94" stroke="${accentColor}" stroke-width="1.8"/><rect x="7" y="6.5" width="4" height="4" fill="#FFFFFF"/><rect x="11" y="10.5" width="4" height="4" fill="#FFFFFF"/><rect x="7" y="14.5" width="4" height="3" fill="#FFFFFF"/><rect x="11" y="6.5" width="4" height="4" fill="${accentColor}"/><text x="33" y="15.2" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="9.5" font-weight="900">${safeCode}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/** Standard Google / Web Mercator pixel coordinate at integer zoom level */
export function latLngToWorldPx(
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

export interface EmbedTrackOverlayGeometry {
  pathD: string;
  s1PathD: string;
  s2PathD: string;
  s3PathD: string;
  startX: number;
  startY: number;
  startAngleDeg: number;
  s1Badge: [number, number];
  s2Badge: [number, number] | null;
  s3Badge: [number, number] | null;
  drsZones: Array<{
    id: string;
    label: string;
    pathD: string;
    mid: [number, number];
  }>;
  corners: Array<{
    id: string;
    label: string;
    title: string;
    pos: [number, number];
  }>;
}

export function buildEmbedTrackGeometry(
  poly: CircuitGeoPolyline | null,
  sectorGeo: CircuitSectorGeometry | null
): EmbedTrackOverlayGeometry | null {
  if (!poly || poly.coords.length < 3 || !sectorGeo) return null;
  const [cx, cy] = latLngToWorldPx(poly.centerLat, poly.centerLng, poly.zoom);
  const project = (pt: GeoLatLng): [number, number] => {
    const [x, y] = latLngToWorldPx(pt.lat, pt.lng, poly.zoom);
    return [Number((x - cx).toFixed(1)), Number((y - cy).toFixed(1))];
  };
  const toOpenPath = (pts: GeoLatLng[]): string =>
    pts
      .map((pt, idx) => {
        const [dx, dy] = project(pt);
        return `${idx === 0 ? "M" : "L"}${dx} ${dy}`;
      })
      .join(" ");

  const rawPts = poly.coords.map(([lat, lng]) => project({ lat, lng }));
  const closed = [...rawPts, rawPts[0]];
  let startAngleDeg = 0;
  for (let i = 0; i < closed.length - 1; i++) {
    const segLen = Math.hypot(
      closed[i + 1][0] - closed[i][0],
      closed[i + 1][1] - closed[i][1]
    );
    if (segLen > 1) {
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

  const pathD =
    rawPts
      .map(([dx, dy], idx) => `${idx === 0 ? "M" : "L"}${dx} ${dy}`)
      .join(" ") + " Z";

  return {
    pathD,
    s1PathD: toOpenPath(sectorGeo.s1),
    s2PathD: toOpenPath(sectorGeo.s2),
    s3PathD: toOpenPath(sectorGeo.s3),
    startX: rawPts[0][0],
    startY: rawPts[0][1],
    startAngleDeg,
    s1Badge: project(sectorGeo.pointAtFraction(1 / 6).position),
    s2Badge: sectorGeo.s2.length > 0 ? project(sectorGeo.s2[0]) : null,
    s3Badge: sectorGeo.s3.length > 0 ? project(sectorGeo.s3[0]) : null,
    drsZones: sectorGeo.drsZones.map((drs) => ({
      id: drs.id,
      label: drs.label,
      pathD: toOpenPath(drs.path),
      mid: project(drs.midpoint),
    })),
    corners: sectorGeo.corners.map((corner) => ({
      id: corner.id,
      label: corner.label,
      title: corner.title,
      pos: project(corner.position),
    })),
  };
}

/** Signature iconic corner nicknames shown on hover/title for well-known F1 circuits */
const ICONIC_CORNER_NAMES: Record<string, string[]> = {
  bahrain: ["T1 Michael Schumacher", "T4", "T10 Hairpin", "T11", "T14"],
  jeddah: ["T1 Chicane", "T13 Banked Hairpin", "T22", "T27 Final Hairpin"],
  "albert-park": ["T1 Jones", "T3", "T6", "T9-10 Fast Chicane", "T13"],
  suzuka: ["T1-2", "Esses", "Degner", "Hairpin", "Spoon", "130R", "Casio Chicane"],
  shanghai: ["T1-2 Snail", "T6 Hairpin", "T11-13", "T14 Hairpin", "T16"],
  miami: ["T1", "T7", "T11", "T14-15 Chicane", "T17 Hairpin"],
  montreal: ["T1-2 Senna S", "T6-7", "T10 Hairpin", "Wall of Champions"],
  monaco: ["Sainte Dévote", "Casino", "Fairmont Hairpin", "Portier", "Nouvelle Chicane", "Rascasse"],
  portimao: ["T1", "T3", "T5 Hairpin", "T8", "T13"],
  silverstone: ["Abbey", "Brooklands", "Copse", "Maggotts-Becketts", "Stowe", "Club"],
  spielberg: ["T1 Niki Lauda", "T3 Remus", "T4 Schlossgold", "T9-10 Rindt"],
  spa: ["La Source", "Eau Rouge / Raidillon", "Les Combes", "Bruxelles", "Pouhon", "Stavelot", "Bus Stop"],
  hungaroring: ["T1", "T2", "T4 Mansell", "T6-7 Chicane", "T12", "T14"],
  monza: ["Variante del Rettifilo", "Variante della Roggia", "Lesmo", "Ascari", "Parabolica"],
  madrid: ["T1 IFEMA", "T5 Valdebebas", "T10 Banked Turn", "T14 Chicane", "T19 Final"],
  baku: ["T1", "T3", "T8 Castle Section", "T15", "T16"],
  istanbul: ["T1", "T4", "T8 Quad-Apex", "T12 Hairpin"],
  singapore: ["T1 Sheares", "T7 Memorial", "T10", "T14", "T16"],
  cota: ["T1 Big Red", "Esses", "T11 Hairpin", "T12", "T15", "T19"],
  "mexico-city": ["T1-3", "T4", "Esses", "Foro Sol Stadium", "Peraltada"],
  interlagos: ["Senna S", "Descida do Lago", "Ferradura", "Bico de Pato", "Junção"],
  "las-vegas": ["T1", "T5", "Sphere Chicane", "T12", "T14 Chicane"],
  lusail: ["T1", "T6 Hairpin", "T10", "T12-14 Triple Right", "T16"],
  "yas-marina": ["T1", "T5 Hairpin", "T6-7 Chicane", "T9 Marsa", "Hotel Section"],
  barcelona: ["T1 Elf", "T4 Repsol", "T5", "T10 La Caixa", "T14"],
  imola: ["Tamburello", "Villeneuve", "Tosa Hairpin", "Piratella", "Acque Minerali", "Rivazza"],
  zandvoort: ["Tarzan", "Hugenholtz", "Scheivlak", "Hans Ernst", "Arie Luyendyk"],
};

function computeHeadingDeg(from: GeoLatLng, to: GeoLatLng, cosLat: number): number {
  const dy = to.lat - from.lat;
  const dx = (to.lng - from.lng) * cosLat;
  // Bearing degrees clockwise from North (0 = N, 90 = E)
  const rad = Math.atan2(dx, dy);
  return ((rad * 180) / Math.PI + 360) % 360;
}

/**
 * Computes S1/S2/S3 sector polylines, live lap-tour interpolator,
 * geometrically accurate DRS zones along the longest straights,
 * and key corner apex pins directly on the real GPS circuit vertices.
 */
export function buildCircuitSectorGeometry(
  circuitId: string,
  closedPath: GeoLatLng[],
  centerLat: number
): CircuitSectorGeometry {
  const emptyFallback: CircuitSectorGeometry = {
    s1: closedPath,
    s2: [],
    s3: [],
    totalDist: 0,
    pointAtFraction: () => ({
      position: closedPath[0] ?? { lat: centerLat, lng: 0 },
      headingDeg: 0,
      sector: "s1",
    }),
    drsZones: [],
    corners: [],
  };

  if (closedPath.length < 4) return emptyFallback;

  const cosLat = Math.max(0.1, Math.cos((centerLat * Math.PI) / 180));
  const segLen: number[] = [];
  const cum: number[] = [0];

  for (let i = 1; i < closedPath.length; i++) {
    const prev = closedPath[i - 1];
    const curr = closedPath[i];
    const d = Math.hypot(curr.lat - prev.lat, (curr.lng - prev.lng) * cosLat);
    segLen.push(d);
    cum.push(cum[i - 1] + d);
  }

  const totalDist = cum[cum.length - 1];
  if (totalDist <= 0) return emptyFallback;

  const pointAtDist = (
    target: number
  ): { position: GeoLatLng; headingDeg: number } => {
    const clamped = Math.max(0, Math.min(totalDist, target));
    for (let i = 1; i < cum.length; i++) {
      if (cum[i] >= clamped) {
        const len = cum[i] - cum[i - 1];
        const t = len > 0 ? (clamped - cum[i - 1]) / len : 0;
        const a = closedPath[i - 1];
        const b = closedPath[i];
        return {
          position: {
            lat: a.lat + (b.lat - a.lat) * t,
            lng: a.lng + (b.lng - a.lng) * t,
          },
          headingDeg: computeHeadingDeg(a, b, cosLat),
        };
      }
    }
    const last = closedPath[closedPath.length - 1];
    const prev = closedPath[closedPath.length - 2];
    return {
      position: last,
      headingDeg: computeHeadingDeg(prev, last, cosLat),
    };
  };

  const sliceRange = (fromDist: number, toDist: number): GeoLatLng[] => {
    const pts: GeoLatLng[] = [pointAtDist(fromDist).position];
    for (let i = 1; i < cum.length - 1; i++) {
      if (cum[i] > fromDist && cum[i] < toDist) {
        pts.push(closedPath[i]);
      }
    }
    pts.push(pointAtDist(toDist).position);
    return pts;
  };

  const split1 = totalDist / 3;
  const split2 = (totalDist * 2) / 3;
  const s1 = sliceRange(0, split1);
  const s2 = sliceRange(split1, split2);
  const s3 = sliceRange(split2, totalDist);

  // --- 1. Detect DRS Zones on the actual longest GPS straights ---
  const spec = getCircuitTrackSpec(circuitId);
  const desiredDrsCount = Math.max(1, Math.min(4, spec.drsZones || 2));

  // Rank individual segments by length (excluding ultra-short corner vertices)
  const rankedSegments = segLen
    .map((len, idx) => ({
      idx,
      len,
      startDist: cum[idx],
      endDist: cum[idx + 1],
      midDist: (cum[idx] + cum[idx + 1]) / 2,
    }))
    .filter((s) => s.len > totalDist * 0.03)
    .sort((a, b) => b.len - a.len);

  const chosenStraights: typeof rankedSegments = [];
  // Prefer including the main start/finish straight (segment 0 or last segment) if it's reasonably long
  const mainStraightCandidates = rankedSegments.filter(
    (s) => s.idx === 0 || s.idx === segLen.length - 1
  );
  if (mainStraightCandidates.length > 0) {
    chosenStraights.push(mainStraightCandidates[0]);
  }

  for (const cand of rankedSegments) {
    if (chosenStraights.length >= desiredDrsCount) break;
    const tooClose = chosenStraights.some((picked) => {
      const diff = Math.abs(picked.midDist - cand.midDist);
      const circularDiff = Math.min(diff, totalDist - diff);
      return circularDiff < totalDist * 0.14;
    });
    if (!tooClose) {
      chosenStraights.push(cand);
    }
  }

  chosenStraights.sort((a, b) => a.startDist - b.startDist);

  const drsZones: CircuitDrsZone[] = chosenStraights.map((seg, i) => {
    // Trim 12% off each end of the straight so the DRS zone sits cleanly inside the braking/activation zone
    const pad = seg.len * 0.12;
    const fromD = seg.startDist + pad;
    const toD = seg.endDist - pad;
    const path = sliceRange(fromD, toD);
    const midpoint = pointAtDist((fromD + toD) / 2).position;
    return {
      id: `drs-${i + 1}`,
      label: `DRS ${i + 1}`,
      path,
      midpoint,
    };
  });

  // --- 2. Detect Key Corner Apex Vertices along the GPS loop ---
  const n = closedPath.length - 1; // unique vertices (exclude duplicate closing point)
  const candidateCorners: Array<{
    vertexIdx: number;
    dist: number;
    turnAngleDeg: number;
    position: GeoLatLng;
  }> = [];

  for (let i = 1; i < n; i++) {
    const prev = closedPath[i - 1];
    const curr = closedPath[i];
    const next = closedPath[(i + 1) % n];

    const v1x = (curr.lng - prev.lng) * cosLat;
    const v1y = curr.lat - prev.lat;
    const v2x = (next.lng - curr.lng) * cosLat;
    const v2y = next.lat - curr.lat;
    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    if (m1 < 1e-6 || m2 < 1e-6) continue;

    const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
    const turnAngleDeg = (Math.acos(dot) * 180) / Math.PI;

    // Only keep genuine corners (> 32° deflection)
    if (turnAngleDeg >= 32) {
      candidateCorners.push({
        vertexIdx: i,
        dist: cum[i],
        turnAngleDeg,
        position: curr,
      });
    }
  }

  // Pick up to 6 well-spaced sharpest corners around the lap so markers never crowd each other
  const sortedBySharpness = [...candidateCorners].sort(
    (a, b) => b.turnAngleDeg - a.turnAngleDeg
  );
  const selectedCorners: typeof candidateCorners = [];
  const minCornerSpacing = totalDist * 0.11;

  for (const c of sortedBySharpness) {
    if (selectedCorners.length >= 6) break;
    // Keep clear of the start/finish strip at dist 0
    const distFromStart = Math.min(c.dist, totalDist - c.dist);
    if (distFromStart < totalDist * 0.04) continue;
    const tooClose = selectedCorners.some((s) => {
      const diff = Math.abs(s.dist - c.dist);
      return Math.min(diff, totalDist - diff) < minCornerSpacing;
    });
    if (!tooClose) {
      selectedCorners.push(c);
    }
  }

  // Order clockwise along lap progression
  selectedCorners.sort((a, b) => a.dist - b.dist);
  const iconicNames = ICONIC_CORNER_NAMES[circuitId] ?? [];
  const totalTurns = Math.max(selectedCorners.length, spec.turns || 14);

  const corners: CircuitCornerPoint[] = selectedCorners.map((c, idx) => {
    const approxTurnNum = Math.max(
      1,
      Math.min(totalTurns, Math.round((c.dist / totalDist) * totalTurns) || 1)
    );
    const iconic = iconicNames[idx];
    const shortLabel = `T${approxTurnNum}`;
    return {
      id: `corner-${idx}`,
      label: shortLabel,
      title: iconic ? `${shortLabel} · ${iconic}` : `Turn ${approxTurnNum}`,
      position: c.position,
    };
  });

  const pointAtFraction = (fraction: number) => {
    const wrapped = ((fraction % 1) + 1) % 1;
    const d = wrapped * totalDist;
    const { position, headingDeg } = pointAtDist(d);
    const sector: "s1" | "s2" | "s3" =
      wrapped < 1 / 3 ? "s1" : wrapped < 2 / 3 ? "s2" : "s3";
    return { position, headingDeg, sector };
  };

  return {
    s1,
    s2,
    s3,
    totalDist,
    pointAtFraction,
    drsZones,
    corners,
  };
}
