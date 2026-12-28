export interface Place {
  /** Stable key derived from rounded coordinates. */
  id: string;
  name: string;
  country?: string;
  countryCode?: string;
  admin1?: string;
  lat: number;
  lon: number;
  timezone?: string;
  isCurrentLocation?: boolean;
}

export function placeId(lat: number, lon: number): string {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

export const DEFAULT_PLACE: Place = {
  id: placeId(27.7172, 85.324),
  name: "Kathmandu",
  country: "Nepal",
  countryCode: "NP",
  admin1: "Bagmati Province",
  lat: 27.7172,
  lon: 85.324,
  timezone: "Asia/Kathmandu",
};
