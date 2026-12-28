import { reverseGeocode } from "./api";
import type { Place } from "./types";
import { placeId } from "./types";

/**
 * Promise wrapper around the Geolocation API with friendly error messages.
 *
 * Browser prompts can sit unanswered indefinitely even when a `timeout`
 * option is passed (the native timeout only starts once permission is
 * granted), so we race the request with our own timer. That keeps the
 * boot screen and the locate spinner from hanging forever.
 */
export function getBrowserPosition(timeoutMs = 9000): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Geolocation is not supported on this device."));
      return;
    }

    let settled = false;
    let timer = 0;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      fn();
    };

    timer = window.setTimeout(() => {
      finish(() => reject(new Error("Finding your location timed out.")));
    }, timeoutMs);

    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => finish(() => resolve(pos)),
        (err) => {
          finish(() => {
            if (err.code === err.PERMISSION_DENIED) {
              reject(new Error("Location permission was denied."));
            } else if (err.code === err.POSITION_UNAVAILABLE) {
              reject(new Error("Your location is unavailable right now."));
            } else {
              reject(new Error("Finding your location timed out."));
            }
          });
        },
        { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 5 * 60_000 },
      );
    } catch {
      finish(() => reject(new Error("Your location is unavailable right now.")));
    }
  });
}

/** Build a Place from raw coordinates, naming it via reverse geocoding. */
export async function placeFromCoords(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<Place> {
  const info = await reverseGeocode(lat, lon, signal);
  return {
    id: placeId(lat, lon),
    ...info,
    lat,
    lon,
    isCurrentLocation: true,
  };
}
