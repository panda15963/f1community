import type { Race } from "../types/race";

export interface GeoPoint {
  lat: number;
  lng: number;
}

/**
 * Exact GPS coordinates for historic & modern FIA F1 World Championship venues (1950–2027).
 * Keyed by lowercase substrings matched against circuitId, circuitName, race name, or country.
 */
const CIRCUIT_COORD_ENTRIES: ReadonlyArray<readonly [string, GeoPoint]> = [
  // Modern & 2026/2027 Grid
  ["melbourne", { lat: -37.8497, lng: 144.968 }],
  ["albert park", { lat: -37.8497, lng: 144.968 }],
  ["shanghai", { lat: 31.3389, lng: 121.2197 }],
  ["suzuka", { lat: 34.8431, lng: 136.541 }],
  ["bahrain", { lat: 26.0325, lng: 50.5106 }],
  ["sakhir", { lat: 26.0325, lng: 50.5106 }],
  ["jeddah", { lat: 21.6319, lng: 39.1044 }],
  ["miami", { lat: 25.9581, lng: -80.2389 }],
  ["montreal", { lat: 45.5, lng: -73.5228 }],
  ["villeneuve", { lat: 45.5, lng: -73.5228 }],
  ["monaco", { lat: 43.7347, lng: 7.4206 }],
  ["monte carlo", { lat: 43.7347, lng: 7.4206 }],
  ["barcelona", { lat: 41.57, lng: 2.2611 }],
  ["catalunya", { lat: 41.57, lng: 2.2611 }],
  ["spielberg", { lat: 47.2197, lng: 14.7647 }],
  ["red bull ring", { lat: 47.2197, lng: 14.7647 }],
  ["osterreichring", { lat: 47.2197, lng: 14.7647 }],
  ["a1-ring", { lat: 47.2197, lng: 14.7647 }],
  ["silverstone", { lat: 52.0786, lng: -1.0169 }],
  ["spa", { lat: 50.4372, lng: 5.9714 }],
  ["francorchamps", { lat: 50.4372, lng: 5.9714 }],
  ["hungaroring", { lat: 47.5789, lng: 19.2486 }],
  ["budapest", { lat: 47.5789, lng: 19.2486 }],
  ["zandvoort", { lat: 52.3888, lng: 4.5409 }],
  ["monza", { lat: 45.6156, lng: 9.2811 }],
  ["madrid", { lat: 40.4655, lng: -3.6164 }],
  ["madring", { lat: 40.4655, lng: -3.6164 }],
  ["ifema", { lat: 40.4655, lng: -3.6164 }],
  ["baku", { lat: 40.3725, lng: 49.8533 }],
  ["singapore", { lat: 1.2914, lng: 103.864 }],
  ["marina bay", { lat: 1.2914, lng: 103.864 }],
  ["austin", { lat: 30.1328, lng: -97.6411 }],
  ["americas", { lat: 30.1328, lng: -97.6411 }],
  ["cota", { lat: 30.1328, lng: -97.6411 }],
  ["mexico", { lat: 19.4042, lng: -99.0907 }],
  ["rodriguez", { lat: 19.4042, lng: -99.0907 }],
  ["interlagos", { lat: -23.7036, lng: -46.6997 }],
  ["sao paulo", { lat: -23.7036, lng: -46.6997 }],
  ["jose carlos pace", { lat: -23.7036, lng: -46.6997 }],
  ["las vegas", { lat: 36.1147, lng: -115.1728 }],
  ["caesars", { lat: 36.1147, lng: -115.1728 }],
  ["lusail", { lat: 25.49, lng: 51.4542 }],
  ["losail", { lat: 25.49, lng: 51.4542 }],
  ["qatar", { lat: 25.49, lng: 51.4542 }],
  ["yas marina", { lat: 24.4672, lng: 54.6031 }],
  ["abu dhabi", { lat: 24.4672, lng: 54.6031 }],
  ["portimao", { lat: 37.227, lng: -8.6267 }],
  ["algarve", { lat: 37.227, lng: -8.6267 }],
  ["istanbul", { lat: 40.9517, lng: 29.405 }],
  ["imola", { lat: 44.3439, lng: 11.7167 }],
  ["enzo e dino", { lat: 44.3439, lng: 11.7167 }],

  // Classic & Historic F1 Circuits (1950–2022)
  ["indianapolis", { lat: 39.795, lng: -86.2347 }],
  ["indy", { lat: 39.795, lng: -86.2347 }],
  ["bremgarten", { lat: 46.9589, lng: 7.4019 }],
  ["reims", { lat: 49.2542, lng: 3.9308 }],
  ["pedralbes", { lat: 41.3903, lng: 2.1167 }],
  ["nurburgring", { lat: 50.3356, lng: 6.9475 }],
  ["nürburgring", { lat: 50.3356, lng: 6.9475 }],
  ["rouen", { lat: 49.3306, lng: 1.0046 }],
  ["buenos aires", { lat: -34.6943, lng: -58.4593 }],
  ["galvez", { lat: -34.6943, lng: -58.4593 }],
  ["pescara", { lat: 42.475, lng: 14.1508 }],
  ["ain-diab", { lat: 33.5786, lng: -7.6875 }],
  ["casablanca", { lat: 33.5786, lng: -7.6875 }],
  ["aintree", { lat: 53.4769, lng: -2.9406 }],
  ["boavista", { lat: 41.1705, lng: -8.6733 }],
  ["monsanto", { lat: 38.7197, lng: -9.2031 }],
  ["sebring", { lat: 27.4547, lng: -81.3483 }],
  ["riverside", { lat: 33.937, lng: -117.2733 }],
  ["watkins glen", { lat: 42.3369, lng: -76.9272 }],
  ["east london", { lat: -33.0486, lng: 27.8736 }],
  ["kyalami", { lat: -25.9994, lng: 28.0706 }],
  ["zeltweg", { lat: 47.2039, lng: 14.7478 }],
  ["charade", { lat: 45.7472, lng: 3.0389 }],
  ["clermont", { lat: 45.7472, lng: 3.0389 }],
  ["brands hatch", { lat: 51.3569, lng: 0.2631 }],
  ["mosport", { lat: 44.0481, lng: -78.6756 }],
  ["mont-tremblant", { lat: 46.1877, lng: -74.6099 }],
  ["jarama", { lat: 40.6171, lng: -3.5856 }],
  ["montjuic", { lat: 41.3664, lng: 2.1517 }],
  ["hockenheim", { lat: 49.3278, lng: 8.5656 }],
  ["paul ricard", { lat: 43.2506, lng: 5.7917 }],
  ["le castellet", { lat: 43.2506, lng: 5.7917 }],
  ["nivelles", { lat: 50.6211, lng: 4.3269 }],
  ["zolder", { lat: 50.9894, lng: 5.2569 }],
  ["anderstorp", { lat: 57.2653, lng: 13.6042 }],
  ["dijon", { lat: 47.3625, lng: 4.8992 }],
  ["jacarepagua", { lat: -22.9756, lng: -43.395 }],
  ["rio", { lat: -22.9756, lng: -43.395 }],
  ["fuji", { lat: 35.3717, lng: 138.927 }],
  ["long beach", { lat: 33.7651, lng: -118.1893 }],
  ["detroit", { lat: 42.3298, lng: -83.0401 }],
  ["dallas", { lat: 32.7774, lng: -96.7587 }],
  ["estoril", { lat: 38.7506, lng: -9.3942 }],
  ["adelaide", { lat: -34.9272, lng: 138.617 }],
  ["jerez", { lat: 36.7083, lng: -6.0342 }],
  ["phoenix", { lat: 33.4479, lng: -112.075 }],
  ["magny-cours", { lat: 46.8642, lng: 3.1636 }],
  ["donington", { lat: 52.8306, lng: -1.3753 }],
  ["aida", { lat: 34.915, lng: 134.221 }],
  ["okayama", { lat: 34.915, lng: 134.221 }],
  ["sepang", { lat: 2.7608, lng: 101.7381 }],
  ["valencia", { lat: 39.4589, lng: -0.3317 }],
  ["yeongam", { lat: 34.7333, lng: 126.4167 }],
  ["korea", { lat: 34.7333, lng: 126.4167 }],
  ["buddh", { lat: 28.3487, lng: 77.5331 }],
  ["sochi", { lat: 43.4057, lng: 39.9578 }],
  ["mugello", { lat: 43.9975, lng: 11.3719 }],

  // Country-level fallbacks for any rare historic alias
  ["united kingdom", { lat: 52.0786, lng: -1.0169 }],
  ["uk", { lat: 52.0786, lng: -1.0169 }],
  ["british", { lat: 52.0786, lng: -1.0169 }],
  ["italy", { lat: 45.6156, lng: 9.2811 }],
  ["san marino", { lat: 44.3439, lng: 11.7167 }],
  ["france", { lat: 46.8642, lng: 3.1636 }],
  ["germany", { lat: 49.3278, lng: 8.5656 }],
  ["spain", { lat: 41.57, lng: 2.2611 }],
  ["belgium", { lat: 50.4372, lng: 5.9714 }],
  ["netherlands", { lat: 52.3888, lng: 4.5409 }],
  ["switzerland", { lat: 46.9589, lng: 7.4019 }],
  ["austria", { lat: 47.2197, lng: 14.7647 }],
  ["hungary", { lat: 47.5789, lng: 19.2486 }],
  ["portugal", { lat: 38.7506, lng: -9.3942 }],
  ["sweden", { lat: 57.2653, lng: 13.6042 }],
  ["turkey", { lat: 40.9517, lng: 29.405 }],
  ["russia", { lat: 43.4057, lng: 39.9578 }],
  ["azerbaijan", { lat: 40.3725, lng: 49.8533 }],
  ["usa", { lat: 30.1328, lng: -97.6411 }],
  ["united states", { lat: 30.1328, lng: -97.6411 }],
  ["canada", { lat: 45.5, lng: -73.5228 }],
  ["brazil", { lat: -23.7036, lng: -46.6997 }],
  ["argentina", { lat: -34.6943, lng: -58.4593 }],
  ["south africa", { lat: -25.9994, lng: 28.0706 }],
  ["morocco", { lat: 33.5786, lng: -7.6875 }],
  ["australia", { lat: -37.8497, lng: 144.968 }],
  ["japan", { lat: 34.8431, lng: 136.541 }],
  ["china", { lat: 31.3389, lng: 121.2197 }],
  ["malaysia", { lat: 2.7608, lng: 101.7381 }],
  ["india", { lat: 28.3487, lng: 77.5331 }],
  ["saudi", { lat: 21.6319, lng: 39.1044 }],
  ["uae", { lat: 24.4672, lng: 54.6031 }],
];

export function resolveRaceCoordinates(race: Race): GeoPoint {
  const haystack = `${race.circuitId} ${race.circuitName} ${race.name} ${race.country}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  for (const [needle, coords] of CIRCUIT_COORD_ENTRIES) {
    if (haystack.includes(needle)) {
      return coords;
    }
  }
  return { lat: 45.6156, lng: 9.2811 }; // Monza fallback
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}
