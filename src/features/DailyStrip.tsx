import { CalendarDays, Droplet } from "lucide-react";
import { CardHeader } from "../components/CardHeader";
import { GlassCard } from "../components/GlassCard";
import { WeatherIcon } from "../components/WeatherIcon";
import type { ForecastResponse } from "../lib/api";
import { clamp, formatWeekday } from "../lib/format";
import {
  dailyPoints,
  describeWeather,
  roundTemp,
  type UnitSystem,
} from "../lib/weather";

interface DailyStripProps {
  data: ForecastResponse;
  unit: UnitSystem;
}

export function DailyStrip({ data, unit }: DailyStripProps) {
  const days = dailyPoints(data);
  if (days.length === 0) return null;

  const lows = days.map((d) => roundTemp(d.tMin, unit));
  const highs = days.map((d) => roundTemp(d.tMax, unit));
  const weekMin = Math.min(...lows);
  const weekMax = Math.max(...highs);
  const span = Math.max(1, weekMax - weekMin);
  const pct = (t: number) => clamp(((t - weekMin) / span) * 100, 0, 100);

  return (
    <GlassCard className="p-5 sm:p-6">
        <CardHeader
          icon={CalendarDays}
          title="7-day forecast"
          sub="Daily highs, lows and chance of precipitation"
        />

        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-7 lg:overflow-visible">
          {days.map((d, i) => {
            const info = describeWeather(d.code, true);
            const lo = lows[i];
            const hi = highs[i];
            const loPct = pct(lo);
            const hiPct = pct(hi);
            const pop = Math.round(d.pop);
            const isToday = i === 0;
            return (
              <div
                key={d.date}
                className={`flex min-w-[122px] flex-1 flex-col items-center gap-1.5 rounded-2xl border px-3 py-3.5 text-center transition ${
                  isToday
                    ? "border-accent/40 bg-accent/10"
                    : "border-line/70 bg-chip"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                    isToday ? "text-accent" : "text-muted"
                  }`}
                >
                  {isToday ? "Today" : formatWeekday(d.date)}
                </span>
                <WeatherIcon name={info.icon} className="h-11 w-11" />
                <span className="max-w-full truncate text-[11px] text-muted">
                  {info.short}
                </span>

                <div className="mt-1 flex w-full items-center gap-1.5 text-xs tabular-nums">
                  <span className="w-6 text-right text-faint">{lo}°</span>
                  <div
                    className="relative h-1.5 flex-1 rounded-full"
                    style={{ background: "var(--track)" }}
                    aria-hidden="true"
                  >
                    <div
                      className="absolute inset-y-0 rounded-full"
                      style={{
                        left: `${loPct}%`,
                        width: `${Math.max(hiPct - loPct, 10)}%`,
                        background:
                          "linear-gradient(90deg, #7dd3fc 0%, #fbbf24 100%)",
                      }}
                    />
                  </div>
                  <span className="w-6 text-left font-semibold text-ink">
                    {hi}°
                  </span>
                </div>

                <span
                  className={`flex items-center gap-1 text-[11px] tabular-nums ${
                    pop >= 15 ? "text-accent" : "text-faint"
                  }`}
                >
                  <Droplet size={10} className="fill-current" />
                  {pop}%
                </span>
              </div>
            );
          })}
        </div>
    </GlassCard>
  );
}
