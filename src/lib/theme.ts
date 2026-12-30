import { currentDayPeriod } from "./weather";

export type ThemeSetting = "dark" | "light" | "auto";
export type ResolvedTheme = "dark" | "light";

export interface ThemeData {
  daily: { time: string[]; sunrise?: string[]; sunset?: string[] };
  utc_offset_seconds: number;
  current: { is_day: number };
}

export function systemPrefersLight(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  );
}

/**
 * Resolve the user's theme preference.
 *
 * - `dark` / `light` are used as-is.
 * - `auto` follows the selected city's local daylight: light between sunrise
 *   and sunset, dark after sunset (falling back to Open-Meteo's `is_day` when
 *   sunrise/sunset are missing or unusable). Before any forecast is available
 *   it follows the system `prefers-color-scheme` instead.
 */
export function resolveTheme(
  setting: ThemeSetting,
  data?: ThemeData | null,
  nowMs = Date.now(),
  prefersLight = false,
): ResolvedTheme {
  if (setting === "dark" || setting === "light") return setting;
  if (data) {
    return currentDayPeriod(data, nowMs).isDay ? "light" : "dark";
  }
  return prefersLight ? "light" : "dark";
}
