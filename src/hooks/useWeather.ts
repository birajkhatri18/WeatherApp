import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  getAirQuality,
  getCurrentWeatherBatch,
  getForecast,
  searchPlaces,
  type CurrentWeatherLite,
} from "../lib/api";
import type { Place } from "../lib/types";

const MINUTE = 60_000;

export function useForecast(place: Place | null) {
  return useQuery({
    queryKey: ["forecast", place?.id],
    queryFn: ({ signal }) => getForecast(place!.lat, place!.lon, signal),
    enabled: place !== null,
    staleTime: 10 * MINUTE,
    gcTime: 60 * MINUTE,
    refetchInterval: 10 * MINUTE,
    retry: 1,
  });
}

export function useAirQuality(place: Place | null) {
  return useQuery({
    queryKey: ["air", place?.id],
    queryFn: ({ signal }) => getAirQuality(place!.lat, place!.lon, signal),
    enabled: place !== null,
    staleTime: 15 * MINUTE,
    gcTime: 60 * MINUTE,
    refetchInterval: 15 * MINUTE,
    retry: 1,
  });
}

/**
 * Current temperature + condition for every saved place, fetched in one
 * batched request. The result is keyed by place id for easy chip lookups.
 */
export function useFavoriteWeather(places: Place[]) {
  const ids = places.map((p) => p.id);
  const query = useQuery({
    queryKey: ["favorite-weather", ids],
    queryFn: ({ signal }) =>
      getCurrentWeatherBatch(
        places.map((p) => ({ lat: p.lat, lon: p.lon })),
        signal,
      ),
    enabled: places.length > 0,
    staleTime: 10 * MINUTE,
    gcTime: 60 * MINUTE,
    refetchInterval: 10 * MINUTE,
    retry: 1,
  });

  const byId: Record<string, CurrentWeatherLite | undefined> = {};
  if (query.data) {
    places.forEach((p, i) => {
      const weather = query.data[i];
      if (weather) byId[p.id] = weather;
    });
  }
  return { ...query, byId };
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

/**
 * Debounced, cached city autocomplete backed by Open-Meteo geocoding.
 * Keeps showing the previous results while the next query is in flight so
 * the dropdown doesn't blink on every keystroke.
 */
export function useCitySearch(query: string) {
  const q = query.trim();
  const debounced = useDebouncedValue(q, 250);
  const enabled = debounced.length >= 2;
  const result = useQuery({
    queryKey: ["geocode", debounced.toLowerCase()],
    queryFn: ({ signal }) => searchPlaces(debounced, signal),
    enabled,
    staleTime: 10 * MINUTE,
    gcTime: 30 * MINUTE,
    retry: 0,
    placeholderData: keepPreviousData,
  });
  // While the user is still typing ahead of the debounce, report "busy".
  const settling = q.length >= 2 && q !== debounced;
  return { ...result, debounced, settling };
}
