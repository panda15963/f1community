import { getCircuitTrackSpec } from "./trackPaths";

export interface GeoLatLng {
  lat: number;
  lng: number;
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
