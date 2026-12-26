import { NextResponse, type NextRequest } from "next/server";
import { resolveRaceCoordinates } from "@/features/race/data/historicCircuitCoords";
import { getRacesBySeason } from "@/features/race/services/raceService";
import { NEXT_F1_SEASON } from "@/lib/constants/f1";
import { enforceRateLimit } from "@/lib/security/guards";

export interface DailyWeatherPoint {
  date: string; // YYYY-MM-DD
  tempMaxC: number;
  tempMinC: number;
  precipProbPct: number;
  windMaxKmh: number;
  weatherCode: number;
  trackCondition: "DRY" | "DAMP" | "WET";
  conditionEn: string;
  conditionKo: string;
  icon: string;
}

export interface CircuitWeatherResponse {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  windDirDeg: number;
  rainMm: number;
  precipProbPct: number;
  weatherCode: number;
  trackCondition: "DRY" | "DAMP" | "WET";
  conditionEn: string;
  conditionKo: string;
  icon: string;
  localTime: string;
  timezone: string;
  daily: DailyWeatherPoint[];
}

export interface SeasonHostWeatherItem {
  raceId: string;
  round: number;
  name: string;
  circuitId: string;
  circuitName: string;
  country: string;
  raceDate: string;
  weather: CircuitWeatherResponse;
}

export interface SeasonWeatherBatchResponse {
  season: number;
  fetchedAt: string;
  items: SeasonHostWeatherItem[];
}

interface OpenMeteoSinglePayload {
  timezone?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    precipitation?: number;
    rain?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
  };
  hourly?: {
    time?: string[];
    precipitation_probability?: number[];
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
  };
}

function describeWmoWeather(
  code: number,
  rainMm: number
): {
  trackCondition: "DRY" | "DAMP" | "WET";
  conditionEn: string;
  conditionKo: string;
  icon: string;
} {
  if (code >= 95) {
    return {
      trackCondition: "WET",
      conditionEn: "Thunderstorm",
      conditionKo: "뇌우",
      icon: "⛈️",
    };
  }
  if (
    rainMm >= 1.0 ||
    (code >= 61 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return {
      trackCondition: "WET",
      conditionEn: "Rain",
      conditionKo: "비",
      icon: "🌧️",
    };
  }
  if (rainMm > 0 || (code >= 51 && code <= 57)) {
    return {
      trackCondition: "DAMP",
      conditionEn: "Drizzle",
      conditionKo: "이슬비",
      icon: "🌦️",
    };
  }
  if (code >= 71 && code <= 77) {
    return {
      trackCondition: "WET",
      conditionEn: "Snow",
      conditionKo: "눈",
      icon: "❄️",
    };
  }
  if (code === 45 || code === 48) {
    return {
      trackCondition: "DAMP",
      conditionEn: "Fog",
      conditionKo: "안개",
      icon: "🌫️",
    };
  }
  if (code === 3) {
    return {
      trackCondition: "DRY",
      conditionEn: "Overcast",
      conditionKo: "흐림",
      icon: "☁️",
    };
  }
  if (code === 1 || code === 2) {
    return {
      trackCondition: "DRY",
      conditionEn: "Partly Cloudy",
      conditionKo: "구름 조금",
      icon: "⛅",
    };
  }
  return {
    trackCondition: "DRY",
    conditionEn: "Clear",
    conditionKo: "맑음",
    icon: "☀️",
  };
}

function normalizeOpenMeteoItem(
  raw: OpenMeteoSinglePayload
): CircuitWeatherResponse | null {
  const current = raw.current;
  if (!current) return null;

  const rainMm = Number(current.rain ?? current.precipitation ?? 0);
  const weatherCode = Number(current.weather_code ?? 0);
  const currentHourPrefix = (current.time ?? "").slice(0, 13);
  let precipProbPct = 0;

  if (
    raw.hourly?.time &&
    raw.hourly.precipitation_probability &&
    currentHourPrefix
  ) {
    const idx = raw.hourly.time.findIndex((t) =>
      t.startsWith(currentHourPrefix)
    );
    if (idx >= 0) {
      precipProbPct = Number(raw.hourly.precipitation_probability[idx] ?? 0);
    }
  }

  const meta = describeWmoWeather(weatherCode, rainMm);

  const daily: DailyWeatherPoint[] = [];
  const dTimes = raw.daily?.time ?? [];
  for (let i = 0; i < Math.min(dTimes.length, 7); i++) {
    const code = Number(raw.daily?.weather_code?.[i] ?? 0);
    const prob = Math.round(
      Number(raw.daily?.precipitation_probability_max?.[i] ?? 0)
    );
    const dMeta = describeWmoWeather(code, prob >= 60 ? 1.2 : prob >= 35 ? 0.2 : 0);
    daily.push({
      date: dTimes[i] ?? "",
      tempMaxC: Math.round(Number(raw.daily?.temperature_2m_max?.[i] ?? 20)),
      tempMinC: Math.round(Number(raw.daily?.temperature_2m_min?.[i] ?? 12)),
      precipProbPct: prob,
      windMaxKmh: Math.round(Number(raw.daily?.wind_speed_10m_max?.[i] ?? 0)),
      weatherCode: code,
      trackCondition: dMeta.trackCondition,
      conditionEn: dMeta.conditionEn,
      conditionKo: dMeta.conditionKo,
      icon: dMeta.icon,
    });
  }

  return {
    temperatureC: Math.round((current.temperature_2m ?? 20) * 10) / 10,
    humidityPct: Math.round(current.relative_humidity_2m ?? 50),
    windKmh: Math.round(current.wind_speed_10m ?? 0),
    windDirDeg: Math.round(current.wind_direction_10m ?? 0),
    rainMm: Math.round(rainMm * 10) / 10,
    precipProbPct: Math.round(precipProbPct),
    weatherCode,
    trackCondition: meta.trackCondition,
    conditionEn: meta.conditionEn,
    conditionKo: meta.conditionKo,
    icon: meta.icon,
    localTime: current.time ?? "",
    timezone: raw.timezone ?? "UTC",
    daily,
  };
}

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "circuit-weather", 60, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode");

  // Batch mode: fetch all next-season (2027) F1 host countries' live weather in ONE Open-Meteo call
  if (mode === "next-season") {
    try {
      const races = await getRacesBySeason(NEXT_F1_SEASON);
      if (races.length === 0) {
        return NextResponse.json(
          {
            season: NEXT_F1_SEASON,
            fetchedAt: new Date().toISOString(),
            items: [],
          } satisfies SeasonWeatherBatchResponse,
          {
            headers: {
              "Cache-Control":
                "public, s-maxage=600, stale-while-revalidate=1200",
            },
          }
        );
      }

      const coordsList = races.map((race) => resolveRaceCoordinates(race));
      const lats = coordsList.map((c) => c.lat.toFixed(3)).join(",");
      const lngs = coordsList.map((c) => c.lng.toFixed(3)).join(",");

      const batchUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&forecast_days=7&timezone=auto`;
      const res = await fetch(batchUrl, {
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: `Weather upstream returned HTTP ${res.status}` },
          { status: 502 }
        );
      }

      const rawJson = (await res.json()) as
        | OpenMeteoSinglePayload
        | OpenMeteoSinglePayload[];
      const rawArray = Array.isArray(rawJson) ? rawJson : [rawJson];

      const items: SeasonHostWeatherItem[] = [];
      races.forEach((race, idx) => {
        const entry = rawArray[idx];
        if (!entry) return;
        const weather = normalizeOpenMeteoItem(entry);
        if (!weather) return;
        items.push({
          raceId: race.id,
          round: race.round,
          name: race.name,
          circuitId: race.circuitId,
          circuitName: race.circuitName,
          country: race.country,
          raceDate: race.raceDate,
          weather,
        });
      });

      const payload: SeasonWeatherBatchResponse = {
        season: NEXT_F1_SEASON,
        fetchedAt: new Date().toISOString(),
        items,
      };

      return NextResponse.json(payload, {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Failed to fetch next-season host countries weather." },
        { status: 502 }
      );
    }
  }

  // Single-coordinate mode (Circuit page & Home Next GP badge)
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json(
      { error: "Valid lat and lng query parameters are required." },
      { status: 400 }
    );
  }

  const rLat = lat.toFixed(3);
  const rLng = lng.toFixed(3);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${rLat}&longitude=${rLng}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&forecast_days=7&timezone=auto`;
    const res = await fetch(url, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Weather upstream returned HTTP ${res.status}` },
        { status: 502 }
      );
    }

    const raw = (await res.json()) as OpenMeteoSinglePayload;
    const payload = normalizeOpenMeteoItem(raw);
    if (!payload) {
      return NextResponse.json(
        { error: "No current weather payload available." },
        { status: 502 }
      );
    }

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach Open-Meteo weather service." },
      { status: 502 }
    );
  }
}
