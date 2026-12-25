import { NextResponse, type NextRequest } from "next/server";
import { enforceRateLimit } from "@/lib/security/guards";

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

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, "circuit-weather", 60, 60_000);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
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

  // Round to 3 decimals (~110m) for better upstream & CDN cache reuse
  const rLat = lat.toFixed(3);
  const rLng = lng.toFixed(3);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${rLat}&longitude=${rLng}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m&hourly=precipitation_probability&forecast_days=1&timezone=auto`;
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

    const raw = (await res.json()) as {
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
    };

    const current = raw.current;
    if (!current) {
      return NextResponse.json(
        { error: "No current weather payload available." },
        { status: 502 }
      );
    }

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
        precipProbPct = Number(
          raw.hourly.precipitation_probability[idx] ?? 0
        );
      }
    }

    const meta = describeWmoWeather(weatherCode, rainMm);

    const payload: CircuitWeatherResponse = {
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
    };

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
