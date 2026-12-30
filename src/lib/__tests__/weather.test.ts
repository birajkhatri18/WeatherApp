import { describe, expect, it } from "vitest";
import type { ForecastResponse } from "../api";
import {
  aqiBand,
  cloudLabel,
  currentDayPeriod,
  currentExtras,
  currentHourIndex,
  dailyPoints,
  describeWeather,
  dewComfort,
  hoursForDate,
  humidityComfort,
  isDaylight,
  localDayIndex,
  nextHours,
  precipUnit,
  pressureDecimals,
  pressureLabel,
  pressureUnitLabel,
  roundTemp,
  skyPresetFor,
  sunState,
  toDisplayDistance,
  toDisplayPrecip,
  toDisplayPressure,
  toDisplaySpeed,
  toDisplayTemp,
  toWindSpeed,
  uvBand,
  visibilityLabel,
  windDecimals,
  windDirLabel,
  windSpeedUnit,
} from "../weather";

function makeForecast(): ForecastResponse {
  return {
    latitude: 27.7172,
    longitude: 85.324,
    utc_offset_seconds: 0,
    timezone: "UTC",
    timezone_abbreviation: "UTC",
    current: {
      time: "2026-06-21T10:00",
      interval: 900,
      temperature_2m: 21.4,
      relative_humidity_2m: 55,
      apparent_temperature: 21,
      is_day: 1,
      precipitation: 0,
      weather_code: 1,
      cloud_cover: 20,
      pressure_msl: 1012,
      wind_speed_10m: 12,
      wind_direction_10m: 180,
      wind_gusts_10m: 25,
    },
    hourly: {
      time: [
        "2026-06-21T09:00",
        "2026-06-21T10:00",
        "2026-06-21T11:00",
        "2026-06-21T12:00",
        "2026-06-21T13:00",
        "2026-06-21T14:00",
      ],
      temperature_2m: [10, 11, 12, 13, 14, 15],
      apparent_temperature: [9, 10, 11, 12, 13, 14],
      relative_humidity_2m: [70, 68, 65, 60, 58, 55],
      dew_point_2m: [4, 5, 6, 7, 8, 9],
      precipitation_probability: [0, 10, 20, null, 40, 50],
      precipitation: [0, 0, 0.2, 0.4, 0.1, 0],
      weather_code: [0, 0, 1, 2, 3, 61],
      cloud_cover: [0, 5, 20, 40, 80, 95],
      visibility: [24000, 23000, 22000, 20000, 15000, 9000],
      wind_speed_10m: [8, 9, 10, 11, 12, 13],
      wind_direction_10m: [180, 185, 190, 195, 200, 205],
      is_day: [1, 1, 1, 1, 1, 0],
    },
    daily: {
      time: ["2026-06-21", "2026-06-22"],
      weather_code: [2, 61],
      temperature_2m_max: [24, 22],
      temperature_2m_min: [12, 11],
      sunrise: ["2026-06-21T05:10", "2026-06-22T05:10"],
      sunset: ["2026-06-21T19:10", "2026-06-22T19:10"],
      uv_index_max: [7.5, 5],
      precipitation_sum: [1.2, 6.4],
      precipitation_probability_max: [55, 80],
      wind_speed_10m_max: [20, 18],
      wind_gusts_10m_max: [35, 30],
    },
  };
}

describe("describeWeather", () => {
  it("maps WMO codes to labels, icons and scenes", () => {
    expect(describeWeather(0, true)).toMatchObject({
      label: "Clear sky",
      icon: "clear-day",
      scene: "clear",
    });
    expect(describeWeather(0, false)).toMatchObject({
      icon: "clear-night",
      scene: "clear",
    });
    expect(describeWeather(1, false)).toMatchObject({
      icon: "partly-night",
      scene: "partly",
    });
    expect(describeWeather(2, true)).toMatchObject({
      label: "Partly cloudy",
      icon: "partly-day",
      scene: "partly",
    });
    expect(describeWeather(3, true)).toMatchObject({
      label: "Overcast",
      icon: "cloudy",
      scene: "cloudy",
    });
    expect(describeWeather(45, true)).toMatchObject({
      icon: "fog",
      scene: "fog",
      intensity: 2,
    });
    expect(describeWeather(48, true).intensity).toBe(3);
  });

  it("distinguishes drizzle, rain, snow and thunder intensities", () => {
    expect(describeWeather(51, true)).toMatchObject({
      icon: "drizzle",
      scene: "rain",
      intensity: 1,
    });
    expect(describeWeather(53, true).icon).toBe("drizzle");
    expect(describeWeather(63, true)).toMatchObject({
      icon: "rain",
      intensity: 2,
    });
    expect(describeWeather(65, true).intensity).toBe(3);
    expect(describeWeather(82, true)).toMatchObject({
      icon: "rain",
      intensity: 3,
    });
    expect(describeWeather(71, true)).toMatchObject({
      icon: "snow",
      scene: "snow",
      intensity: 1,
    });
    expect(describeWeather(86, true).intensity).toBe(3);
    expect(describeWeather(95, true)).toMatchObject({
      icon: "thunder",
      scene: "thunder",
      intensity: 2,
    });
    expect(describeWeather(99, true).intensity).toBe(3);
  });

  it("falls back gracefully for unknown codes", () => {
    const unknown = describeWeather(123, false);
    expect(unknown).toMatchObject({
      scene: "partly",
      icon: "partly-night",
      intensity: 1,
    });
  });
});

describe("skyPresetFor", () => {
  it("picks day and night presets", () => {
    expect(skyPresetFor("clear", true)).toBe("clear-day");
    expect(skyPresetFor("clear", false)).toBe("clear-night");
    expect(skyPresetFor("partly", true)).toBe("partly-day");
    expect(skyPresetFor("partly", false)).toBe("partly-night");
    expect(skyPresetFor("cloudy", true)).toBe("cloudy-day");
    expect(skyPresetFor("cloudy", false)).toBe("cloudy-night");
    expect(skyPresetFor("rain", true)).toBe("rain-day");
    expect(skyPresetFor("rain", false)).toBe("rain-night");
    expect(skyPresetFor("snow", true)).toBe("snow-day");
    expect(skyPresetFor("snow", false)).toBe("snow-night");
    expect(skyPresetFor("fog", true)).toBe("fog");
    expect(skyPresetFor("fog", false)).toBe("fog");
    expect(skyPresetFor("thunder", true)).toBe("thunder");
  });
});

describe("unit conversions", () => {
  it("converts temperatures", () => {
    expect(toDisplayTemp(0, "imperial")).toBe(32);
    expect(toDisplayTemp(100, "metric")).toBe(100);
    expect(roundTemp(100, "imperial")).toBe(212);
    expect(toDisplayTemp(-40, "imperial")).toBe(-40);
  });

  it("converts speed, distance and precipitation", () => {
    expect(toDisplaySpeed(100, "imperial")).toBeCloseTo(62.1371, 3);
    expect(toDisplayDistance(1609.344, "imperial")).toBeCloseTo(1, 6);
    expect(toDisplayPrecip(25.4, "imperial")).toBeCloseTo(1, 6);
    expect(toDisplayPrecip(5, "metric")).toBe(5);
    expect(precipUnit("metric")).toBe("mm");
    expect(precipUnit("imperial")).toBe("in");
  });

  it("converts wind speed to km/h, mph and m/s", () => {
    expect(toWindSpeed(36, "kmh")).toBe(36);
    expect(toWindSpeed(100, "mph")).toBeCloseTo(62.1371, 3);
    expect(toWindSpeed(36, "ms")).toBeCloseTo(10, 6);
    expect(windSpeedUnit("kmh")).toBe("km/h");
    expect(windSpeedUnit("mph")).toBe("mph");
    expect(windSpeedUnit("ms")).toBe("m/s");
    expect(windDecimals("kmh")).toBe(0);
    expect(windDecimals("mph")).toBe(0);
    expect(windDecimals("ms")).toBe(1);
  });

  it("converts pressure to hPa or inHg", () => {
    expect(toDisplayPressure(1013.25, "hpa")).toBe(1013.25);
    expect(toDisplayPressure(1013.25, "inhg")).toBeCloseTo(29.92, 2);
    expect(pressureUnitLabel("hpa")).toBe("hPa");
    expect(pressureUnitLabel("inhg")).toBe("inHg");
    expect(pressureDecimals("hpa")).toBe(0);
    expect(pressureDecimals("inhg")).toBe(2);
  });
});

describe("air quality and UV bands", () => {
  it("uses the European AQI thresholds", () => {
    expect(aqiBand(0).label).toBe("Good");
    expect(aqiBand(20).label).toBe("Good");
    expect(aqiBand(20.1).label).toBe("Fair");
    expect(aqiBand(40).label).toBe("Fair");
    expect(aqiBand(40.5).label).toBe("Moderate");
    expect(aqiBand(60).label).toBe("Moderate");
    expect(aqiBand(61).label).toBe("Poor");
    expect(aqiBand(80).label).toBe("Poor");
    expect(aqiBand(81).label).toBe("Very poor");
    expect(aqiBand(100).label).toBe("Very poor");
    expect(aqiBand(100.1).label).toBe("Extremely poor");
  });

  it("uses standard UV index thresholds", () => {
    expect(uvBand(0).label).toBe("Low");
    expect(uvBand(2.9).label).toBe("Low");
    expect(uvBand(3).label).toBe("Moderate");
    expect(uvBand(5.9).label).toBe("Moderate");
    expect(uvBand(6).label).toBe("High");
    expect(uvBand(7.9).label).toBe("High");
    expect(uvBand(8).label).toBe("Very high");
    expect(uvBand(10.9).label).toBe("Very high");
    expect(uvBand(11).label).toBe("Extreme");
  });
});

describe("comfort labels", () => {
  it("describes humidity, dew point, pressure, visibility and clouds", () => {
    expect(humidityComfort(20)).toBe("Dry air");
    expect(humidityComfort(45)).toBe("Comfortable");
    expect(humidityComfort(70)).toBe("A little humid");
    expect(humidityComfort(85)).toBe("Very humid");

    expect(dewComfort(5)).toBe("Dry and crisp");
    expect(dewComfort(12)).toBe("Comfortable");
    expect(dewComfort(18)).toBe("A little muggy");
    expect(dewComfort(24)).toBe("Muggy");

    expect(pressureLabel(990)).toBe("Low pressure");
    expect(pressureLabel(1010)).toBe("Normal pressure");
    expect(pressureLabel(1030)).toBe("High pressure");

    expect(visibilityLabel(500)).toBe("Poor visibility");
    expect(visibilityLabel(2000)).toBe("Moderate visibility");
    expect(visibilityLabel(6000)).toBe("Good visibility");
    expect(visibilityLabel(15000)).toBe("Excellent visibility");

    expect(cloudLabel(5)).toBe("Clear skies");
    expect(cloudLabel(25)).toBe("Scattered clouds");
    expect(cloudLabel(50)).toBe("Mostly cloudy");
    expect(cloudLabel(90)).toBe("Overcast");
  });

  it("maps wind degrees to 16 compass points", () => {
    expect(windDirLabel(0)).toBe("N");
    expect(windDirLabel(22.5)).toBe("NNE");
    expect(windDirLabel(45)).toBe("NE");
    expect(windDirLabel(90)).toBe("E");
    expect(windDirLabel(180)).toBe("S");
    expect(windDirLabel(270)).toBe("W");
    expect(windDirLabel(337.5)).toBe("NNW");
    expect(windDirLabel(359)).toBe("N");
    expect(windDirLabel(360)).toBe("N");
    expect(windDirLabel(-90)).toBe("W");
  });
});

describe("hourly extraction", () => {
  const data = makeForecast();

  it("finds the current hour by local wall-clock key", () => {
    expect(currentHourIndex(data, Date.UTC(2026, 5, 21, 10, 30))).toBe(1);
    expect(currentHourIndex(data, Date.UTC(2026, 5, 21, 12, 0))).toBe(3);
  });

  it("respects non-hour UTC offsets such as Nepal (+5:45)", () => {
    const nepal = { ...data, utc_offset_seconds: 20700 };
    // 04:15 UTC == 10:00 in Kathmandu.
    expect(currentHourIndex(nepal, Date.UTC(2026, 5, 21, 4, 15))).toBe(1);
  });

  it("clamps before the first and after the last available hour", () => {
    expect(currentHourIndex(data, Date.UTC(2026, 5, 21, 7, 0))).toBe(0);
    expect(currentHourIndex(data, Date.UTC(2026, 5, 21, 23, 0))).toBe(5);
  });

  it("returns upcoming hours with nulls coerced safely", () => {
    const hours = nextHours(data, 3, Date.UTC(2026, 5, 21, 10, 30));
    expect(hours).toHaveLength(3);
    expect(hours.map((h) => h.time)).toEqual([
      "2026-06-21T10:00",
      "2026-06-21T11:00",
      "2026-06-21T12:00",
    ]);
    expect(hours.map((h) => h.temp)).toEqual([11, 12, 13]);
    expect(hours.map((h) => h.pop)).toEqual([10, 20, 0]);
    expect(hours[2].isDay).toBe(true);
  });

  it("extracts visibility, dew point and today's max UV at the current hour", () => {
    const extras = currentExtras(data, Date.UTC(2026, 5, 21, 10, 30));
    expect(extras).toEqual({ visibility: 23000, dewPoint: 5, uvToday: 7.5 });
  });

  it("handles an empty hourly array without throwing", () => {
    const empty = {
      ...data,
      hourly: { ...data.hourly, time: [] },
    };
    expect(currentHourIndex(empty)).toBe(0);
    expect(nextHours(empty)).toEqual([]);
  });

  it("extracts all hourly points for one local date with wind fields", () => {
    const hours = hoursForDate(data, "2026-06-21");
    expect(hours).toHaveLength(6);
    expect(hours[0]).toMatchObject({
      time: "2026-06-21T09:00",
      temp: 10,
      code: 0,
      isDay: true,
      pop: 0,
      windSpeed: 8,
      windDirection: 180,
    });
    expect(hours[5]).toMatchObject({
      time: "2026-06-21T14:00",
      isDay: false,
      pop: 50,
      windSpeed: 13,
    });
    expect(hoursForDate(data, "2026-06-22")).toEqual([]);
  });

  it("includes daily max wind and gusts in dailyPoints", () => {
    const days = dailyPoints(data);
    expect(days).toHaveLength(2);
    expect(days[0]).toMatchObject({
      date: "2026-06-21",
      windMax: 20,
      windGusts: 35,
    });
    expect(days[1]).toMatchObject({
      date: "2026-06-22",
      windMax: 18,
      windGusts: 30,
    });
  });
});

describe("sunState", () => {
  const rise = "2026-06-21T06:00";
  const set = "2026-06-21T18:00";

  it("reports before sunrise", () => {
    const s = sunState(rise, set, 0, Date.UTC(2026, 5, 21, 5, 0));
    expect(s.phase).toBe("before");
    expect(s.progress).toBe(0);
    expect(s.message).toBe("Sunrise in 1h 00m");
    expect(s.daylightMinutes).toBe(720);
    expect(s.riseLabel).toBe("6:00 AM");
    expect(s.setLabel).toBe("6:00 PM");
  });

  it("reports progress during the day", () => {
    const s = sunState(rise, set, 0, Date.UTC(2026, 5, 21, 12, 0));
    expect(s.phase).toBe("day");
    expect(s.progress).toBeCloseTo(0.5, 5);
    expect(s.message).toBe("Sunset in 6h 00m");
  });

  it("reports after sunset and counts down to tomorrow's sunrise", () => {
    const s = sunState(rise, set, 0, Date.UTC(2026, 5, 21, 20, 0));
    expect(s.phase).toBe("after");
    expect(s.progress).toBe(1);
    expect(s.message).toBe("Sunrise in 10h 00m");
  });

  it("accounts for the city's UTC offset", () => {
    // 12:00 in Kathmandu (+5:45) is 06:15 UTC.
    const s = sunState(rise, set, 20700, Date.UTC(2026, 5, 21, 6, 15));
    expect(s.phase).toBe("day");
    expect(s.progress).toBeCloseTo(0.5, 5);
  });

  it("degrades gracefully when times are missing", () => {
    const s = sunState(undefined, undefined, 0);
    expect(s.phase).toBe("unknown");
    expect(s.riseLabel).toBe("--");
    expect(s.daylightMinutes).toBe(0);
  });

  it("uses tomorrow's sunrise for the after-sunset countdown when available", () => {
    const s = sunState(
      rise,
      set,
      0,
      Date.UTC(2026, 5, 21, 20, 0),
      "2026-06-22T06:35",
    );
    expect(s.phase).toBe("after");
    expect(s.message).toBe("Sunrise in 10h 35m");
  });

  it("formats sunrise and sunset labels in 24-hour style", () => {
    const s = sunState(
      rise,
      set,
      0,
      Date.UTC(2026, 5, 21, 12, 0),
      undefined,
      "24h",
    );
    expect(s.riseLabel).toBe("06:00");
    expect(s.setLabel).toBe("18:00");
  });
});

describe("local day lookup and day/night period", () => {
  const data = makeForecast();

  it("finds the current local date in daily.time", () => {
    expect(localDayIndex(data, 0, Date.UTC(2026, 5, 21, 10, 0))).toBe(0);
    expect(localDayIndex(data, 0, Date.UTC(2026, 5, 22, 10, 0))).toBe(1);
    expect(localDayIndex(data, 0, Date.UTC(2026, 5, 25, 10, 0))).toBe(-1);
  });

  it("rolls the local day over using the city's UTC offset", () => {
    const nepal = {
      ...data,
      utc_offset_seconds: 20700,
      daily: {
        ...data.daily,
        time: ["2026-06-21", "2026-06-22"],
        sunrise: ["2026-06-21T05:10", "2026-06-22T05:05"],
        sunset: ["2026-06-21T19:10", "2026-06-22T19:12"],
      },
    };
    // 18:45 UTC on Jun 21 is 00:30 on Jun 22 in Kathmandu.
    const now = Date.UTC(2026, 5, 21, 18, 45);
    expect(localDayIndex(nepal, nepal.utc_offset_seconds, now)).toBe(1);

    const period = currentDayPeriod(nepal, now);
    expect(period).toMatchObject({
      isDay: false,
      fromSun: true,
      riseISO: "2026-06-22T05:05",
      setISO: "2026-06-22T19:12",
    });
  });

  it("compares the local clock against sunrise and sunset", () => {
    const rise = "2026-06-21T05:10";
    const set = "2026-06-21T19:10";
    expect(isDaylight(rise, set, 0, Date.UTC(2026, 5, 21, 4, 0))).toBe(false);
    expect(isDaylight(rise, set, 0, Date.UTC(2026, 5, 21, 5, 10))).toBe(true);
    expect(isDaylight(rise, set, 0, Date.UTC(2026, 5, 21, 12, 0))).toBe(true);
    expect(isDaylight(rise, set, 0, Date.UTC(2026, 5, 21, 19, 11))).toBe(false);
    expect(isDaylight(undefined, set, 0)).toBeNull();
    // Polar day/night can report set <= rise; let callers use the API flag.
    expect(isDaylight("2026-06-21T12:00", "2026-06-21T12:00", 0)).toBeNull();
  });

  it("prefers sunrise/sunset over the fetched is_day flag", () => {
    const morning = currentDayPeriod(data, Date.UTC(2026, 5, 21, 4, 0));
    expect(morning).toMatchObject({ isDay: false, fromSun: true });

    const noon = currentDayPeriod(data, Date.UTC(2026, 5, 21, 12, 0));
    expect(noon).toMatchObject({ isDay: true, fromSun: true });

    const evening = currentDayPeriod(data, Date.UTC(2026, 5, 21, 20, 0));
    expect(evening).toMatchObject({ isDay: false, fromSun: true });
  });

  it("falls back to is_day when sunrise or sunset is unavailable", () => {
    const noSun = {
      ...data,
      daily: { ...data.daily, sunrise: [], sunset: [] },
    };
    expect(currentDayPeriod(noSun, Date.UTC(2026, 5, 21, 12, 0))).toMatchObject({
      isDay: true,
      fromSun: false,
    });
  });
});
