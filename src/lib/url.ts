import { searchPlaces } from "./api";
import type { Place } from "./types";

export interface CityParam {
  name: string;
  country?: string;
}

/** Read `?city=Name[&country=XX]` from the current URL. */
export function readCityParam(): CityParam | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("city")?.trim();
    if (!name) return null;
    const country = params.get("country")?.trim().toUpperCase() || undefined;
    return { name, country };
  } catch {
    return null;
  }
}

/** Keep the address bar in sync with the active city (no history spam). */
export function writeCityToUrl(place: Place | null): void {
  try {
    const url = new URL(window.location.href);
    if (place && !place.isCurrentLocation && place.name && place.name !== "My location") {
      url.searchParams.set("city", place.name);
      if (place.countryCode) {
        url.searchParams.set("country", place.countryCode.toUpperCase());
      } else {
        url.searchParams.delete("country");
      }
    } else {
      url.searchParams.delete("city");
      url.searchParams.delete("country");
    }
    window.history.replaceState(null, "", url.toString());
  } catch {
    /* history may be unavailable in sandboxed frames – ignore */
  }
}

/** Resolve `?city=` to a concrete place; the country hint wins when present. */
export async function resolveCityParam(param: CityParam): Promise<Place | null> {
  const results = await searchPlaces(param.name, undefined, param.country ? 10 : 6);
  if (!results.length) return null;
  if (param.country) {
    const match = results.find(
      (r) => r.countryCode?.toUpperCase() === param.country,
    );
    if (match) return match;
  }
  return results[0];
}
