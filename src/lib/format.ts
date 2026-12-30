export type TimeFormat = "12h" | "24h";

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Turn an Open-Meteo local wall-clock string ("2026-12-28T13:00" or
 * "2026-12-28") into a Date whose UTC fields hold those wall-clock values.
 */
export function wallDate(iso: string): Date {
  let s = iso;
  if (iso.length === 10) s = `${iso}T12:00:00Z`;
  else if (iso.length === 16) s = `${iso}:00Z`;
  else if (iso.length === 19) s = `${iso}Z`;
  return new Date(s);
}

export function minutesOfDay(iso: string): number | null {
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatHour(iso: string, timeFormat: TimeFormat = "12h"): string {
  if (timeFormat === "24h") {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "UTC",
    }).format(wallDate(iso));
  }
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    timeZone: "UTC",
  }).format(wallDate(iso));
}

export function formatClockFromWall(
  iso: string,
  timeFormat: TimeFormat = "12h",
): string {
  const d = wallDate(iso);
  if (Number.isNaN(d.getTime())) return "--";
  if (timeFormat === "24h") {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "UTC",
    }).format(d);
  }
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(d);
}

export function formatWeekday(isoDate: string, style: "short" | "long" = "short"): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: style,
    timeZone: "UTC",
  }).format(wallDate(isoDate));
}

export function formatMonthDay(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(wallDate(isoDate));
}

/** Current wall-clock time in a city with the given UTC offset (ms since epoch). */
export function cityLocalDate(utcOffsetSeconds: number, nowMs = Date.now()): Date {
  return new Date(nowMs + utcOffsetSeconds * 1000);
}

export function formatCityClock(
  localShifted: Date,
  timeFormat: TimeFormat = "12h",
): string {
  if (timeFormat === "24h") {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "UTC",
    }).format(localShifted);
  }
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(localShifted);
}

export function formatCityDate(localShifted: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(localShifted);
}

/** Short relative label for "last updated" captions. */
export function timeAgo(fromMs: number, nowMs = Date.now()): string {
  if (!fromMs || fromMs > nowMs) return "just now";
  const seconds = Math.round((nowMs - fromMs) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${Math.max(1, minutes)} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function durationLabel(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h <= 0) return `${mm}m`;
  return `${h}h ${pad2(mm)}m`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function countryFlag(code?: string): string {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return "";
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)),
  );
}
