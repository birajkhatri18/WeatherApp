import { describe, expect, it } from "vitest";
import {
  cityLocalDate,
  clamp,
  countryFlag,
  durationLabel,
  formatCityClock,
  formatCityDate,
  formatClockFromWall,
  formatHour,
  formatMonthDay,
  formatWeekday,
  minutesOfDay,
  pad2,
  timeAgo,
  wallDate,
} from "../format";

describe("wall-clock formatting", () => {
  it("pads numbers", () => {
    expect(pad2(3)).toBe("03");
    expect(pad2(12)).toBe("12");
  });

  it("parses Open-Meteo wall-clock strings as UTC-shifted dates", () => {
    const d = wallDate("2026-12-28T13:45");
    expect(d.getUTCFullYear()).toBe(2026);
    expect(d.getUTCMonth()).toBe(11);
    expect(d.getUTCDate()).toBe(28);
    expect(d.getUTCHours()).toBe(13);
    expect(d.getUTCMinutes()).toBe(45);
    expect(wallDate("2026-12-28").getUTCDate()).toBe(28);
    expect(wallDate("2026-12-28T13:45:30").getUTCSeconds()).toBe(30);
  });

  it("formats hours in 12-hour style", () => {
    expect(formatHour("2026-12-28T00:00")).toBe("12 AM");
    expect(formatHour("2026-12-28T12:00")).toBe("12 PM");
    expect(formatHour("2026-12-28T13:00")).toBe("1 PM");
    expect(formatClockFromWall("2026-06-21T06:05")).toBe("6:05 AM");
    expect(formatClockFromWall("not-a-date")).toBe("--");
  });

  it("formats times in 24-hour style when requested", () => {
    expect(formatHour("2026-12-28T00:00", "24h")).toBe("00:00");
    expect(formatHour("2026-12-28T13:00", "24h")).toBe("13:00");
    expect(formatHour("2026-12-28T13:00", "12h")).toBe("1 PM");
    expect(formatClockFromWall("2026-06-21T06:05", "24h")).toBe("06:05");
    expect(formatClockFromWall("2026-06-21T18:05", "24h")).toBe("18:05");
    expect(formatClockFromWall("bad-date", "24h")).toBe("--");
  });

  it("formats weekdays and short dates", () => {
    expect(formatWeekday("2026-12-28")).toBe("Mon");
    expect(formatWeekday("2026-12-28", "long")).toBe("Monday");
    expect(formatMonthDay("2026-12-28")).toBe("Dec 28");
  });

  it("extracts minutes of day", () => {
    expect(minutesOfDay("2026-06-21T06:30")).toBe(390);
    expect(minutesOfDay("2026-06-21")).toBeNull();
  });
});

describe("city local time", () => {
  it("rolls over the date for large positive offsets", () => {
    // 18:15 UTC on Jan 1 is 00:00 on Jan 2 in Kathmandu (+5:45).
    const local = cityLocalDate(20700, Date.UTC(2026, 0, 1, 18, 15));
    expect(formatCityClock(local)).toBe("12:00 AM");
    expect(formatCityDate(local)).toBe("Friday, Jan 2");
  });

  it("handles negative offsets", () => {
    // 02:00 UTC is 21:00 the previous day in New York (-5h, winter).
    const local = cityLocalDate(-18000, Date.UTC(2026, 0, 2, 2, 0));
    expect(formatCityClock(local)).toBe("9:00 PM");
    expect(formatCityDate(local)).toBe("Thursday, Jan 1");
  });

  it("formats city clocks in 24-hour style", () => {
    const midnight = cityLocalDate(20700, Date.UTC(2026, 0, 1, 18, 15));
    expect(formatCityClock(midnight, "24h")).toBe("00:00");
    const evening = cityLocalDate(-18000, Date.UTC(2026, 0, 2, 2, 0));
    expect(formatCityClock(evening, "24h")).toBe("21:00");
  });
});

describe("labels and helpers", () => {
  it("formats durations", () => {
    expect(durationLabel(-10)).toBe("0m");
    expect(durationLabel(0)).toBe("0m");
    expect(durationLabel(45)).toBe("45m");
    expect(durationLabel(60)).toBe("1h 00m");
    expect(durationLabel(125)).toBe("2h 05m");
  });

  it("formats relative update times", () => {
    const from = 1_700_000_000_000;
    expect(timeAgo(0, from)).toBe("just now");
    expect(timeAgo(from + 10_000, from)).toBe("just now");
    expect(timeAgo(from, from + 10_000)).toBe("just now");
    expect(timeAgo(from, from + 90_000)).toBe("2 min ago");
    expect(timeAgo(from, from + 3 * 60_000)).toBe("3 min ago");
    expect(timeAgo(from, from + 60 * 60_000)).toBe("1 hr ago");
    expect(timeAgo(from, from + 2 * 60 * 60_000)).toBe("2 hrs ago");
    expect(timeAgo(from, from + 25 * 60 * 60_000)).toBe("1 day ago");
    expect(timeAgo(from, from + 50 * 60 * 60_000)).toBe("2 days ago");
  });

  it("clamps values", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });

  it("turns country codes into flag emoji", () => {
    expect(countryFlag("NP")).toBe("\u{1F1F3}\u{1F1F5}");
    expect(countryFlag("us")).toBe("\u{1F1FA}\u{1F1F8}");
    expect(countryFlag("USA")).toBe("");
    expect(countryFlag(undefined)).toBe("");
  });
});
