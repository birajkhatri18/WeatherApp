import type { SkyPresetName } from "../lib/weather";

export type Rgb = [number, number, number];

export interface SkyConfig {
  bgTop: Rgb;
  bgMid: Rgb;
  bgBottom: Rgb;
  /** 0..1 opacity of the sun glow / disc. */
  sun: number;
  /** 0..1 opacity of the moon. */
  moon: number;
  /** 0..1 star field visibility. */
  stars: number;
  /** Number of cloud sprites (0..16). */
  cloudCount: number;
  /** Multiplier on each cloud's base opacity. */
  cloudAlpha: number;
  /** 0 = white clouds, 1 = slate storm clouds. */
  cloudDark: number;
  /** Drift speed multiplier. */
  cloudSpeed: number;
  /** 0..1 rain density. */
  rain: number;
  /** 0..1 snow density. */
  snow: number;
  /** 0..1 fog band density. */
  fog: number;
  /** 0..1 lightning activity. */
  lightning: number;
}

function hex(h: string): Rgb {
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}

export const SKY_PRESETS: Record<SkyPresetName, SkyConfig> = {
  twilight: {
    bgTop: hex("#0a1230"),
    bgMid: hex("#1d2f63"),
    bgBottom: hex("#4a5a8f"),
    sun: 0,
    moon: 0,
    stars: 0.45,
    cloudCount: 6,
    cloudAlpha: 0.6,
    cloudDark: 0.25,
    cloudSpeed: 0.6,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "clear-day": {
    bgTop: hex("#0a4a9e"),
    bgMid: hex("#2f8bd6"),
    bgBottom: hex("#9fd6f2"),
    sun: 1,
    moon: 0,
    stars: 0,
    cloudCount: 4,
    cloudAlpha: 0.62,
    cloudDark: 0,
    cloudSpeed: 0.7,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "clear-night": {
    bgTop: hex("#040718"),
    bgMid: hex("#0c1638"),
    bgBottom: hex("#1b2a5e"),
    sun: 0,
    moon: 1,
    stars: 1,
    cloudCount: 2,
    cloudAlpha: 0.4,
    cloudDark: 0.35,
    cloudSpeed: 0.5,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "partly-day": {
    bgTop: hex("#0f3f7a"),
    bgMid: hex("#3779b8"),
    bgBottom: hex("#8cbad9"),
    sun: 0.8,
    moon: 0,
    stars: 0,
    cloudCount: 8,
    cloudAlpha: 0.78,
    cloudDark: 0.15,
    cloudSpeed: 0.85,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "partly-night": {
    bgTop: hex("#060a1c"),
    bgMid: hex("#101c40"),
    bgBottom: hex("#22325f"),
    sun: 0,
    moon: 0.9,
    stars: 0.8,
    cloudCount: 6,
    cloudAlpha: 0.6,
    cloudDark: 0.5,
    cloudSpeed: 0.7,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "cloudy-day": {
    bgTop: hex("#263a52"),
    bgMid: hex("#48617c"),
    bgBottom: hex("#7b93aa"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 12,
    cloudAlpha: 0.88,
    cloudDark: 0.45,
    cloudSpeed: 1,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  "cloudy-night": {
    bgTop: hex("#0a101c"),
    bgMid: hex("#172234"),
    bgBottom: hex("#2a3a52"),
    sun: 0,
    moon: 0.35,
    stars: 0.25,
    cloudCount: 11,
    cloudAlpha: 0.75,
    cloudDark: 0.7,
    cloudSpeed: 0.9,
    rain: 0,
    snow: 0,
    fog: 0,
    lightning: 0,
  },
  fog: {
    bgTop: hex("#2a3644"),
    bgMid: hex("#4d5f72"),
    bgBottom: hex("#8296a8"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 8,
    cloudAlpha: 0.5,
    cloudDark: 0.35,
    cloudSpeed: 0.35,
    rain: 0,
    snow: 0,
    fog: 0.9,
    lightning: 0,
  },
  "rain-day": {
    bgTop: hex("#0e2038"),
    bgMid: hex("#233f5f"),
    bgBottom: hex("#476587"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 14,
    cloudAlpha: 0.95,
    cloudDark: 0.8,
    cloudSpeed: 1.5,
    rain: 0.6,
    snow: 0,
    fog: 0.15,
    lightning: 0,
  },
  "rain-night": {
    bgTop: hex("#060c18"),
    bgMid: hex("#101d32"),
    bgBottom: hex("#1e3048"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 13,
    cloudAlpha: 0.85,
    cloudDark: 0.9,
    cloudSpeed: 1.4,
    rain: 0.6,
    snow: 0,
    fog: 0.15,
    lightning: 0,
  },
  "snow-day": {
    bgTop: hex("#33475f"),
    bgMid: hex("#5d7896"),
    bgBottom: hex("#a3bcd4"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 13,
    cloudAlpha: 0.85,
    cloudDark: 0.3,
    cloudSpeed: 0.8,
    rain: 0,
    snow: 0.7,
    fog: 0.2,
    lightning: 0,
  },
  "snow-night": {
    bgTop: hex("#0c1524"),
    bgMid: hex("#1b2c44"),
    bgBottom: hex("#35496a"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 11,
    cloudAlpha: 0.7,
    cloudDark: 0.6,
    cloudSpeed: 0.7,
    rain: 0,
    snow: 0.65,
    fog: 0.2,
    lightning: 0,
  },
  thunder: {
    bgTop: hex("#080a1a"),
    bgMid: hex("#171b3c"),
    bgBottom: hex("#2c2f5e"),
    sun: 0,
    moon: 0,
    stars: 0,
    cloudCount: 16,
    cloudAlpha: 1,
    cloudDark: 1,
    cloudSpeed: 1.9,
    rain: 0.9,
    snow: 0,
    fog: 0.1,
    lightning: 1,
  },
};

/** Preset config with precipitation density tuned by the forecast intensity. */
export function skyConfigFor(preset: SkyPresetName, intensity: 1 | 2 | 3 = 2): SkyConfig {
  const base = SKY_PRESETS[preset];
  if (preset === "rain-day" || preset === "rain-night") {
    return {
      ...base,
      rain: intensity === 1 ? 0.36 : intensity === 2 ? 0.62 : 0.95,
    };
  }
  if (preset === "snow-day" || preset === "snow-night") {
    return {
      ...base,
      snow: intensity === 1 ? 0.4 : intensity === 2 ? 0.66 : 0.92,
    };
  }
  return base;
}
