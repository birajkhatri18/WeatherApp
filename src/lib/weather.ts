import type { ForecastResponse } from "./api";
import {
  cityLocalDate,
  durationLabel,
  formatClockFromWall,
  minutesOfDay,
  pad2,
  type TimeFormat,
} from "./format";

/* ------------------------------------------------------------------ */
/* WMO weather codes                                                   */
/* ------------------------------------------------------------------ */

export type Scene =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "thunder";

export type WeatherIconName =
  | "clear-day"
  | "clear-night"
  | "partly-day"
  | "partly-night"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunder";

export type SkyPresetName =
  | "twilight"
  | "clear-day"
  | "clear-night"
  | "partly-day"
  | "partly-night"
  | "cloudy-day"
  | "cloudy-night"
  | "fog"
  | "rain-day"
  | "rain-night"
  | "snow-day"
  | "snow-night"
  | "thunder";

export interface WeatherInfo {
  /** Full label, e.g. "Partly cloudy". */
  label: string;
  /** Compact label for tight tiles. */
  short: string;
  icon: WeatherIconName;
  scene: Scene;
  /** 1 = light, 2 = moderate, 3 = heavy. Drives sky particle density. */
  intensity: 1 | 2 | 3;
}

export function describeWeather(code: number, isDay: boolean): WeatherInfo {
  switch (code) {
    case 0:
      return {
        label: "Clear sky",
        short: "Clear",
        icon: isDay ? "clear-day" : "clear-night",
        scene: "clear",
        intensity: 1,
      };
    case 1:
      return {
        label: "Mainly clear",
        short: "Mostly clear",
        icon: isDay ? "partly-day" : "partly-night",
        scene: "partly",
        intensity: 1,
      };
    case 2:
      return {
        label: "Partly cloudy",
        short: "Partly cloudy",
        icon: isDay ? "partly-day" : "partly-night",
        scene: "partly",
        intensity: 1,
      };
    case 3:
      return {
        label: "Overcast",
        short: "Overcast",
        icon: "cloudy",
        scene: "cloudy",
        intensity: 2,
      };
    case 45:
      return { label: "Fog", short: "Fog", icon: "fog", scene: "fog", intensity: 2 };
    case 48:
      return {
        label: "Freezing fog",
        short: "Rime fog",
        icon: "fog",
        scene: "fog",
        intensity: 3,
      };
    case 51:
      return {
        label: "Light drizzle",
        short: "Drizzle",
        icon: "drizzle",
        scene: "rain",
        intensity: 1,
      };
    case 53:
      return {
        label: "Drizzle",
        short: "Drizzle",
        icon: "drizzle",
        scene: "rain",
        intensity: 1,
      };
    case 55:
      return {
        label: "Dense drizzle",
        short: "Drizzle",
        icon: "drizzle",
        scene: "rain",
        intensity: 2,
      };
    case 56:
    case 57:
      return {
        label: "Freezing drizzle",
        short: "Icy drizzle",
        icon: "drizzle",
        scene: "rain",
        intensity: 2,
      };
    case 61:
      return {
        label: "Light rain",
        short: "Light rain",
        icon: "rain",
        scene: "rain",
        intensity: 1,
      };
    case 63:
      return { label: "Rain", short: "Rain", icon: "rain", scene: "rain", intensity: 2 };
    case 65:
      return {
        label: "Heavy rain",
        short: "Heavy rain",
        icon: "rain",
        scene: "rain",
        intensity: 3,
      };
    case 66:
    case 67:
      return {
        label: "Freezing rain",
        short: "Icy rain",
        icon: "rain",
        scene: "rain",
        intensity: 3,
      };
    case 71:
      return {
        label: "Light snow",
        short: "Light snow",
        icon: "snow",
        scene: "snow",
        intensity: 1,
      };
    case 73:
      return { label: "Snow", short: "Snow", icon: "snow", scene: "snow", intensity: 2 };
    case 75:
      return {
        label: "Heavy snow",
        short: "Heavy snow",
        icon: "snow",
        scene: "snow",
        intensity: 3,
      };
    case 77:
      return {
        label: "Snow grains",
        short: "Snow grains",
        icon: "snow",
        scene: "snow",
        intensity: 1,
      };
    case 80:
      return {
        label: "Light showers",
        short: "Showers",
        icon: "rain",
        scene: "rain",
        intensity: 1,
      };
    case 81:
      return {
        label: "Rain showers",
        short: "Showers",
        icon: "rain",
        scene: "rain",
        intensity: 2,
      };
    case 82:
      return {
        label: "Violent rain showers",
        short: "Heavy showers",
        icon: "rain",
        scene: "rain",
        intensity: 3,
      };
    case 85:
      return {
        label: "Light snow showers",
        short: "Snow showers",
        icon: "snow",
        scene: "snow",
        intensity: 1,
      };
    case 86:
      return {
        label: "Heavy snow showers",
        short: "Snow showers",
        icon: "snow",
        scene: "snow",
        intensity: 3,
      };
    case 95:
      return {
        label: "Thunderstorm",
        short: "Storm",
        icon: "thunder",
        scene: "thunder",
        intensity: 2,
      };
    case 96:
      return {
        label: "Thunderstorm with hail",
        short: "Hail storm",
        icon: "thunder",
        scene: "thunder",
        intensity: 3,
      };
    case 99:
      return {
        label: "Severe thunderstorm with hail",
        short: "Hail storm",
        icon: "thunder",
        scene: "thunder",
        intensity: 3,
      };
    default:
      return {
        label: "Unsettled",
        short: "Unsettled",
        icon: isDay ? "partly-day" : "partly-night",
        scene: "partly",
        intensity: 1,
      };
  }
}

export function skyPresetFor(scene: Scene, isDay: boolean): SkyPresetName {
  switch (scene) {
    case "clear":
      return isDay ? "clear-day" : "clear-night";
    case "partly":
      return isDay ? "partly-day" : "partly-night";
    case "cloudy":
      return isDay ? "cloudy-day" : "cloudy-night";
    case "fog":
      return "fog";
    case "rain":
      return isDay ? "rain-day" : "rain-night";
    case "snow":
      return isDay ? "snow-day" : "snow-night";
    case "thunder":
      return "thunder";
  }
}

export const SCENE_ACCENT: Record<Scene, string> = {
  clear: "#fbbf24",
  partly: "#7dd3fc",
  cloudy: "#a5b4fc",
  fog: "#cbd5e1",
  rain: "#38bdf8",
  snow: "#e0f2fe",
  thunder: "#c4b5fd",
};

/* ------------------------------------------------------------------ */
/* Units                                                               */
/* ------------------------------------------------------------------ */

export type UnitSystem = "metric" | "imperial";

export function toDisplayTemp(celsius: number, unit: UnitSystem): number {
  return unit === "metric" ? celsius : (celsius * 9) / 5 + 32;
}

export function roundTemp(celsius: number, unit: UnitSystem): number {
  return Math.round(toDisplayTemp(celsius, unit));
}

export function tempUnit(unit: UnitSystem): string {
  return unit === "metric" ? "°C" : "°F";
}

export function toDisplaySpeed(kmh: number, unit: UnitSystem): number {
  return unit === "metric" ? kmh : kmh * 0.621371;
}

export function speedUnit(unit: UnitSystem): string {
  return unit === "metric" ? "km/h" : "mph";
}

export function toDisplayDistance(meters: number, unit: UnitSystem): number {
  return unit === "metric" ? meters / 1000 : meters / 1609.344;
}

export function distanceUnit(unit: UnitSystem): string {
  return unit === "metric" ? "km" : "mi";
}

/** Open-Meteo reports precipitation in millimetres. */
export function toDisplayPrecip(mm: number, unit: UnitSystem): number {
  return unit === "metric" ? mm : mm / 25.4;
}

export function precipUnit(unit: UnitSystem): string {
  return unit === "metric" ? "mm" : "in";
}

export type WindUnit = "kmh" | "mph" | "ms";
export type PressureUnit = "hpa" | "inhg";

/** Convert a wind speed reported in km/h to the selected display unit. */
export function toWindSpeed(kmh: number, windUnit: WindUnit): number {
  switch (windUnit) {
    case "mph":
      return kmh * 0.621371;
    case "ms":
      return kmh / 3.6;
    case "kmh":
    default:
      return kmh;
  }
}

export function windSpeedUnit(windUnit: WindUnit): string {
  switch (windUnit) {
    case "mph":
      return "mph";
    case "ms":
      return "m/s";
    case "kmh":
    default:
      return "km/h";
  }
}

export function windDecimals(windUnit: WindUnit): number {
  return windUnit === "ms" ? 1 : 0;
}

/** Convert a pressure reported in hPa to the selected display unit. */
export function toDisplayPressure(hpa: number, pressureUnit: PressureUnit): number {
  return pressureUnit === "inhg" ? hpa * 0.029529983071445 : hpa;
}

export function pressureUnitLabel(pressureUnit: PressureUnit): string {
  return pressureUnit === "inhg" ? "inHg" : "hPa";
}

export function pressureDecimals(pressureUnit: PressureUnit): number {
  return pressureUnit === "inhg" ? 2 : 0;
}

/* ------------------------------------------------------------------ */
/* Derived forecast slices                                             */
/* ------------------------------------------------------------------ */

export interface HourPoint {
  time: string;
  temp: number;
  code: number;
  isDay: boolean;
  pop: number;
  precip: number;
}

export interface DayPoint {
  date: string;
  code: number;
  tMax: number;
  tMin: number;
  sunrise: string;
  sunset: string;
  uv: number;
  precipSum: number;
  pop: number;
  windMax: number;
  windGusts: number;
}

export interface DayHourPoint {
  time: string;
  temp: number;
  code: number;
  isDay: boolean;
  pop: number;
  precip: number;
  windSpeed: number;
  windDirection: number;
}

export function currentHourIndex(
  data: ForecastResponse,
  nowMs = Date.now(),
): number {
  const local = cityLocalDate(data.utc_offset_seconds, nowMs);
  const key = `${local.getUTCFullYear()}-${pad2(local.getUTCMonth() + 1)}-${pad2(
    local.getUTCDate(),
  )}T${pad2(local.getUTCHours())}:00`;
  const times = data.hourly.time;
  if (times.length === 0) return 0;
  const exact = times.indexOf(key);
  if (exact >= 0) return exact;
  const next = times.findIndex((t) => t >= key);
  // If the clock is past the forecast window, pin to the last known hour
  // instead of jumping back to midnight.
  return next >= 0 ? next : times.length - 1;
}

export function nextHours(
  data: ForecastResponse,
  count = 24,
  nowMs = Date.now(),
): HourPoint[] {
  const start = currentHourIndex(data, nowMs);
  const h = data.hourly;
  const end = Math.min(start + count, h.time.length);
  const out: HourPoint[] = [];
  for (let i = start; i < end; i++) {
    out.push({
      time: h.time[i],
      temp: h.temperature_2m[i],
      code: h.weather_code[i],
      isDay: h.is_day[i] === 1,
      pop: h.precipitation_probability?.[i] ?? 0,
      precip: h.precipitation?.[i] ?? 0,
    });
  }
  return out;
}

export function dailyPoints(data: ForecastResponse): DayPoint[] {
  const d = data.daily;
  return d.time.map((date, i) => ({
    date,
    code: d.weather_code[i],
    tMax: d.temperature_2m_max[i],
    tMin: d.temperature_2m_min[i],
    sunrise: d.sunrise[i],
    sunset: d.sunset[i],
    uv: d.uv_index_max?.[i] ?? 0,
    precipSum: d.precipitation_sum?.[i] ?? 0,
    pop: d.precipitation_probability_max?.[i] ?? 0,
    windMax: d.wind_speed_10m_max?.[i] ?? 0,
    windGusts: d.wind_gusts_10m_max?.[i] ?? 0,
  }));
}

/** Hourly points belonging to one local calendar date (`YYYY-MM-DD`). */
export function hoursForDate(
  data: ForecastResponse,
  date: string,
): DayHourPoint[] {
  const h = data.hourly;
  const prefix = `${date}T`;
  const out: DayHourPoint[] = [];
  for (let i = 0; i < h.time.length; i++) {
    if (!h.time[i].startsWith(prefix)) continue;
    out.push({
      time: h.time[i],
      temp: h.temperature_2m[i],
      code: h.weather_code[i],
      isDay: h.is_day?.[i] === 1,
      pop: h.precipitation_probability?.[i] ?? 0,
      precip: h.precipitation?.[i] ?? 0,
      windSpeed: h.wind_speed_10m?.[i] ?? 0,
      windDirection: h.wind_direction_10m?.[i] ?? 0,
    });
  }
  return out;
}

export interface CurrentExtras {
  visibility: number | null;
  dewPoint: number | null;
  uvToday: number;
}

export function currentExtras(
  data: ForecastResponse,
  nowMs = Date.now(),
): CurrentExtras {
  const i = currentHourIndex(data, nowMs);
  const dayIdx = localDayIndex(data, data.utc_offset_seconds, nowMs);
  return {
    visibility: data.hourly.visibility?.[i] ?? null,
    dewPoint: data.hourly.dew_point_2m?.[i] ?? null,
    uvToday: data.daily.uv_index_max?.[dayIdx >= 0 ? dayIdx : 0] ?? 0,
  };
}

/* ------------------------------------------------------------------ */
/* Air quality, UV, comfort bands                                      */
/* ------------------------------------------------------------------ */

export interface Band {
  label: string;
  color: string;
  advice: string;
}

export function aqiBand(aqi: number): Band {
  if (aqi <= 20)
    return {
      label: "Good",
      color: "#34d399",
      advice: "Air quality is good — a great day to be outside.",
    };
  if (aqi <= 40)
    return {
      label: "Fair",
      color: "#a3e635",
      advice: "Air quality is fair — enjoy your usual outdoor activities.",
    };
  if (aqi <= 60)
    return {
      label: "Moderate",
      color: "#fbbf24",
      advice: "Moderate air quality — sensitive groups should take it easy.",
    };
  if (aqi <= 80)
    return {
      label: "Poor",
      color: "#fb923c",
      advice: "Poor air quality — reduce prolonged outdoor exertion.",
    };
  if (aqi <= 100)
    return {
      label: "Very poor",
      color: "#f87171",
      advice: "Very poor air quality — stay indoors where possible.",
    };
  return {
    label: "Extremely poor",
    color: "#c084fc",
    advice: "Extremely poor air quality — avoid outdoor activity.",
  };
}

export function uvBand(uv: number): Band {
  if (uv < 3)
    return { label: "Low", color: "#34d399", advice: "No protection needed." };
  if (uv < 6)
    return {
      label: "Moderate",
      color: "#fbbf24",
      advice: "Wear sunscreen if you're outside.",
    };
  if (uv < 8)
    return {
      label: "High",
      color: "#fb923c",
      advice: "Seek shade around midday.",
    };
  if (uv < 11)
    return {
      label: "Very high",
      color: "#f87171",
      advice: "Extra protection needed.",
    };
  return {
    label: "Extreme",
    color: "#c084fc",
    advice: "Avoid the sun around midday.",
  };
}

export function humidityComfort(rh: number): string {
  if (rh < 30) return "Dry air";
  if (rh <= 60) return "Comfortable";
  if (rh <= 75) return "A little humid";
  return "Very humid";
}

export function dewComfort(dewPointC: number): string {
  if (dewPointC < 10) return "Dry and crisp";
  if (dewPointC < 16) return "Comfortable";
  if (dewPointC < 21) return "A little muggy";
  return "Muggy";
}

export function pressureLabel(hpa: number): string {
  if (hpa < 1000) return "Low pressure";
  if (hpa > 1020) return "High pressure";
  return "Normal pressure";
}

export function visibilityLabel(meters: number): string {
  const km = meters / 1000;
  if (km >= 10) return "Excellent visibility";
  if (km >= 4) return "Good visibility";
  if (km >= 1) return "Moderate visibility";
  return "Poor visibility";
}

export function cloudLabel(percent: number): string {
  if (percent < 12) return "Clear skies";
  if (percent < 40) return "Scattered clouds";
  if (percent < 75) return "Mostly cloudy";
  return "Overcast";
}

const WIND_DIRECTIONS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];

export function windDirLabel(degrees: number): string {
  const d = ((degrees % 360) + 360) % 360;
  return WIND_DIRECTIONS[Math.round(d / 22.5) % 16];
}

/* ------------------------------------------------------------------ */
/* Sun position                                                        */
/* ------------------------------------------------------------------ */

/** Index of the city's current local date inside `daily.time`, or -1. */
export function localDayIndex(
  data: { daily: { time: string[] } },
  utcOffsetSeconds: number,
  nowMs = Date.now(),
): number {
  const local = cityLocalDate(utcOffsetSeconds, nowMs);
  const key = `${local.getUTCFullYear()}-${pad2(local.getUTCMonth() + 1)}-${pad2(
    local.getUTCDate(),
  )}`;
  return data.daily.time?.indexOf(key) ?? -1;
}

/**
 * Whether the city is in daylight right now, compared against that local
 * day's sunrise and sunset. Returns `null` when the times are missing or
 * unusable (e.g. polar day/night), so callers can fall back to the API's
 * `is_day` flag.
 */
export function isDaylight(
  riseISO: string | undefined,
  setISO: string | undefined,
  utcOffsetSeconds: number,
  nowMs = Date.now(),
): boolean | null {
  const rise = riseISO ? minutesOfDay(riseISO) : null;
  const set = setISO ? minutesOfDay(setISO) : null;
  if (rise === null || set === null || set <= rise) return null;
  const local = cityLocalDate(utcOffsetSeconds, nowMs);
  const nowMin =
    local.getUTCHours() * 60 + local.getUTCMinutes() + local.getUTCSeconds() / 60;
  return nowMin >= rise && nowMin <= set;
}

export interface DayPeriod {
  isDay: boolean;
  /** True when derived from the day's sunrise/sunset, false when using `is_day`. */
  fromSun: boolean;
  riseISO?: string;
  setISO?: string;
}

/**
 * Live day/night state for the city clock. Uses the local date's sunrise and
 * sunset when available so the label flips at the correct minute, even if the
 * forecast was fetched hours ago or the session crosses local midnight.
 */
export function currentDayPeriod(
  data: {
    daily: { time: string[]; sunrise?: string[]; sunset?: string[] };
    utc_offset_seconds: number;
    current: { is_day: number };
  },
  nowMs = Date.now(),
): DayPeriod {
  const offset = data.utc_offset_seconds;
  const idx = localDayIndex(data, offset, nowMs);
  const riseISO = idx >= 0 ? data.daily.sunrise?.[idx] : undefined;
  const setISO = idx >= 0 ? data.daily.sunset?.[idx] : undefined;
  const fromSun = isDaylight(riseISO, setISO, offset, nowMs);
  if (fromSun !== null) {
    return { isDay: fromSun, fromSun: true, riseISO, setISO };
  }
  return {
    isDay: data.current.is_day === 1,
    fromSun: false,
    riseISO,
    setISO,
  };
}

export interface SunState {
  phase: "before" | "day" | "after" | "unknown";
  /** 0 (sunrise) → 1 (sunset). */
  progress: number;
  message: string;
  daylightMinutes: number;
  riseLabel: string;
  setLabel: string;
}

export function sunState(
  riseISO: string | undefined,
  setISO: string | undefined,
  utcOffsetSeconds: number,
  nowMs = Date.now(),
  nextRiseISO?: string,
  timeFormat: TimeFormat = "12h",
): SunState {
  const riseLabel = riseISO ? formatClockFromWall(riseISO, timeFormat) : "--";
  const setLabel = setISO ? formatClockFromWall(setISO, timeFormat) : "--";
  const rise = riseISO ? minutesOfDay(riseISO) : null;
  const set = setISO ? minutesOfDay(setISO) : null;
  if (rise === null || set === null || set <= rise) {
    return {
      phase: "unknown",
      progress: 0.5,
      message: "Daylight hours unavailable",
      daylightMinutes: 0,
      riseLabel,
      setLabel,
    };
  }
  const local = cityLocalDate(utcOffsetSeconds, nowMs);
  const nowMin =
    local.getUTCHours() * 60 + local.getUTCMinutes() + local.getUTCSeconds() / 60;
  const daylight = set - rise;
  if (nowMin < rise) {
    return {
      phase: "before",
      progress: 0,
      message: `Sunrise in ${durationLabel(rise - nowMin)}`,
      daylightMinutes: daylight,
      riseLabel,
      setLabel,
    };
  }
  if (nowMin <= set) {
    return {
      phase: "day",
      progress: (nowMin - rise) / daylight,
      message: `Sunset in ${durationLabel(set - nowMin)}`,
      daylightMinutes: daylight,
      riseLabel,
      setLabel,
    };
  }
  // Count down to the next day's actual sunrise when it's known; otherwise
  // reuse today's time-of-day as a good approximation.
  const nextRise = nextRiseISO ? minutesOfDay(nextRiseISO) : null;
  const targetRise = nextRise ?? rise;
  return {
    phase: "after",
    progress: 1,
    message: `Sunrise in ${durationLabel(1440 - nowMin + targetRise)}`,
    daylightMinutes: daylight,
    riseLabel,
    setLabel,
  };
}
