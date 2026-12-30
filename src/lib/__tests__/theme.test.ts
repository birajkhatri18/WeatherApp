import { describe, expect, it } from "vitest";
import { resolveTheme, type ThemeData } from "../theme";

function makeThemeData(overrides: Partial<ThemeData> = {}): ThemeData {
  return {
    utc_offset_seconds: 0,
    daily: {
      time: ["2026-06-21"],
      sunrise: ["2026-06-21T06:00"],
      sunset: ["2026-06-21T18:00"],
    },
    current: { is_day: 1 },
    ...overrides,
  };
}

describe("resolveTheme", () => {
  it("returns explicit dark and light themes unchanged", () => {
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
    expect(resolveTheme("dark", makeThemeData(), Date.UTC(2026, 5, 21, 12))).toBe(
      "dark",
    );
    expect(resolveTheme("light", makeThemeData(), Date.UTC(2026, 5, 21, 23))).toBe(
      "light",
    );
  });

  it("follows the selected city's daylight in auto mode", () => {
    const data = makeThemeData();
    expect(resolveTheme("auto", data, Date.UTC(2026, 5, 21, 12, 0))).toBe(
      "light",
    );
    expect(resolveTheme("auto", data, Date.UTC(2026, 5, 21, 20, 0))).toBe(
      "dark",
    );
    expect(resolveTheme("auto", data, Date.UTC(2026, 5, 21, 4, 0))).toBe(
      "dark",
    );
  });

  it("accounts for the city's UTC offset", () => {
    const nepal = makeThemeData({
      utc_offset_seconds: 20700,
      daily: {
        time: ["2026-06-21"],
        sunrise: ["2026-06-21T05:10"],
        sunset: ["2026-06-21T19:10"],
      },
    });
    // 13:30 UTC == 19:15 in Kathmandu, just after sunset.
    expect(resolveTheme("auto", nepal, Date.UTC(2026, 5, 21, 13, 30))).toBe(
      "dark",
    );
    // 07:00 UTC == 12:45 in Kathmandu, daytime.
    expect(resolveTheme("auto", nepal, Date.UTC(2026, 5, 21, 7, 0))).toBe(
      "light",
    );
  });

  it("falls back to is_day when sunrise/sunset are missing", () => {
    const noSun = makeThemeData({
      daily: { time: ["2026-06-21"], sunrise: [], sunset: [] },
      current: { is_day: 0 },
    });
    expect(resolveTheme("auto", noSun, Date.UTC(2026, 5, 21, 12, 0))).toBe(
      "dark",
    );
  });

  it("uses the system preference until forecast data is available", () => {
    expect(resolveTheme("auto", null, Date.now(), true)).toBe("light");
    expect(resolveTheme("auto", undefined, Date.now(), false)).toBe("dark");
  });
});
