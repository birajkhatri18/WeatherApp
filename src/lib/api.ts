import type { Place } from "./types";
import { placeId } from "./types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

const CURRENT_VARS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
].join(",");

const HOURLY_VARS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "dew_point_2m",
  "precipitation_probability",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "visibility",
  "wind_speed_10m",
  "wind_direction_10m",
  "is_day",
].join(",");

const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_sum",
  "precipitation_probability_max",
  "wind_speed_10m_max",
  "wind_gusts_10m_max",
].join(",");

const AIR_VARS = [
  "european_aqi",
  "us_aqi",
  "pm10",
  "pm2_5",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "ozone",
].join(",");

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  current: {
    time: string;
    interval: number;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    dew_point_2m: number[];
    precipitation_probability: (number | null)[];
    precipitation: number[];
    weather_code: number[];
    cloud_cover: number[];
    visibility: (number | null)[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: (number | null)[];
    precipitation_sum: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
  };
}

export interface AirQualityResponse {
  current: {
    time: string;
    european_aqi: number | null;
    us_aqi: number | null;
    pm10: number | null;
    pm2_5: number | null;
    nitrogen_dioxide: number | null;
    sulphur_dioxide: number | null;
    ozone: number | null;
  };
}

interface GeoApiResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

interface ReverseApiResult {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

export interface ReverseResult {
  name: string;
  country?: string;
  countryCode?: string;
  admin1?: string;
}

export async function getForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: CURRENT_VARS,
    hourly: HOURLY_VARS,
    daily: DAILY_VARS,
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Weather service responded with ${res.status}`);
  return (await res.json()) as ForecastResponse;
}

const CURRENT_LITE_VARS = [
  "temperature_2m",
  "weather_code",
  "is_day",
].join(",");

const FAVORITE_BATCH_SIZE = 20;

export interface CurrentWeatherLite {
  temperature_2m: number;
  weather_code: number;
  is_day: number;
}

interface CurrentBatchItem {
  latitude?: number;
  longitude?: number;
  current?: Partial<CurrentWeatherLite>;
}

async function fetchCurrentBatch(
  places: { lat: number; lon: number }[],
  signal?: AbortSignal,
): Promise<(CurrentWeatherLite | null)[]> {
  const params = new URLSearchParams({
    latitude: places.map((p) => p.lat.toFixed(4)).join(","),
    longitude: places.map((p) => p.lon.toFixed(4)).join(","),
    current: CURRENT_LITE_VARS,
    timezone: "auto",
  });
  const res = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Weather service responded with ${res.status}`);
  const json = (await res.json()) as CurrentBatchItem | CurrentBatchItem[];
  const items = Array.isArray(json) ? json : [json];
  return places.map((_, i) => {
    const cur = items[i]?.current;
    if (
      !cur ||
      typeof cur.temperature_2m !== "number" ||
      typeof cur.weather_code !== "number"
    ) {
      return null;
    }
    return {
      temperature_2m: cur.temperature_2m,
      weather_code: cur.weather_code,
      is_day: cur.is_day ?? 1,
    };
  });
}

/**
 * Lightweight current-conditions lookup for saved places. Open-Meteo accepts
 * comma-separated coordinates and returns an array in the same order, so all
 * saved cities are fetched in one request (chunked for very large lists).
 */
export async function getCurrentWeatherBatch(
  places: { lat: number; lon: number }[],
  signal?: AbortSignal,
): Promise<(CurrentWeatherLite | null)[]> {
  if (places.length === 0) return [];
  const chunks: { lat: number; lon: number }[][] = [];
  for (let i = 0; i < places.length; i += FAVORITE_BATCH_SIZE) {
    chunks.push(places.slice(i, i + FAVORITE_BATCH_SIZE));
  }
  const results = await Promise.all(
    chunks.map((chunk) => fetchCurrentBatch(chunk, signal)),
  );
  return results.flat();
}

export async function getAirQuality(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<AirQualityResponse> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: AIR_VARS,
    timezone: "auto",
  });
  const res = await fetch(`${AIR_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Air quality service responded with ${res.status}`);
  return (await res.json()) as AirQualityResponse;
}

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
  count = 6,
): Promise<Place[]> {
  const params = new URLSearchParams({
    name: query,
    count: String(count),
    language: "en",
    format: "json",
  });
  const res = await fetch(`${GEO_URL}?${params.toString()}`, { signal });
  if (!res.ok) throw new Error("Location search is unavailable right now.");
  const data = (await res.json()) as { results?: GeoApiResult[] };
  return (data.results ?? []).map((r) => ({
    id: placeId(r.latitude, r.longitude),
    name: r.name,
    country: r.country,
    countryCode: r.country_code,
    admin1: r.admin1,
    lat: r.latitude,
    lon: r.longitude,
    timezone: r.timezone,
  }));
}

export async function reverseGeocode(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<ReverseResult> {
  try {
    const params = new URLSearchParams({
      latitude: lat.toFixed(5),
      longitude: lon.toFixed(5),
      localityLanguage: "en",
    });
    const res = await fetch(`${REVERSE_URL}?${params.toString()}`, { signal });
    if (!res.ok) throw new Error("reverse geocode failed");
    const d = (await res.json()) as ReverseApiResult;
    const name = d.city || d.locality || d.principalSubdivision || "My location";
    const admin1 =
      d.principalSubdivision && d.principalSubdivision !== name
        ? d.principalSubdivision
        : undefined;
    return {
      name,
      country: d.countryName || undefined,
      countryCode: d.countryCode || undefined,
      admin1,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return { name: "My location" };
  }
}
