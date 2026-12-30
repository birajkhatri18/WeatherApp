import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarDays,
  ChevronDown,
  Droplet,
  Sunrise,
  Sunset,
  Wind,
  X,
} from "lucide-react";
import { CardHeader } from "../components/CardHeader";
import { GlassCard } from "../components/GlassCard";
import { WeatherIcon } from "../components/WeatherIcon";
import type { ForecastResponse } from "../lib/api";
import {
  clamp,
  formatClockFromWall,
  formatHour,
  formatMonthDay,
  formatWeekday,
} from "../lib/format";
import {
  dailyPoints,
  describeWeather,
  hoursForDate,
  precipUnit,
  roundTemp,
  toDisplayPrecip,
  toWindSpeed,
  windDecimals,
  windDirLabel,
  windSpeedUnit,
  type UnitSystem,
} from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

interface DailyStripProps {
  data: ForecastResponse;
  unit: UnitSystem;
}

const DETAIL_ID = "day-detail-panel";

export function DailyStrip({ data, unit }: DailyStripProps) {
  const windUnit = useAppStore((s) => s.windUnit);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const days = dailyPoints(data);
  if (days.length === 0) return null;

  const lows = days.map((d) => roundTemp(d.tMin, unit));
  const highs = days.map((d) => roundTemp(d.tMax, unit));
  const weekMin = Math.min(...lows);
  const weekMax = Math.max(...highs);
  const span = Math.max(1, weekMax - weekMin);
  const pct = (t: number) => clamp(((t - weekMin) / span) * 100, 0, 100);

  const selectedIdx = selectedDate
    ? days.findIndex((d) => d.date === selectedDate)
    : -1;
  const selectedDay = selectedIdx >= 0 ? days[selectedIdx] : null;
  const selectedHours = selectedDay
    ? hoursForDate(data, selectedDay.date)
    : [];
  const selectedInfo = selectedDay
    ? describeWeather(selectedDay.code, true)
    : null;
  const windDec = windDecimals(windUnit);
  const pUnit = precipUnit(unit);
  const precipDecimals = unit === "metric" ? 1 : 2;
  const precipitationText = (mm: number) =>
    `${toDisplayPrecip(mm, unit).toFixed(precipDecimals)} ${pUnit}`;
  const windText = (kmh: number) =>
    `${toWindSpeed(kmh, windUnit).toFixed(windDec)} ${windSpeedUnit(windUnit)}`;

  return (
    <GlassCard className="p-5 sm:p-6">
      <CardHeader
        icon={CalendarDays}
        title="7-day forecast"
        sub="Tap a day for hourly temperatures, rain, wind and sun times"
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
          const isSelected = selectedDate === d.date;
          return (
            <button
              key={d.date}
              type="button"
              onClick={() =>
                setSelectedDate((prev) => (prev === d.date ? null : d.date))
              }
              aria-expanded={isSelected}
              aria-controls={DETAIL_ID}
              title={
                isSelected
                  ? "Hide day details"
                  : `Show details for ${isToday ? "today" : formatWeekday(d.date, "long")}`
              }
              className={`flex min-w-[122px] flex-1 flex-col items-center gap-1.5 rounded-2xl border px-3 py-3.5 text-center transition hover:border-accent/50 hover:bg-accent/10 ${
                isSelected
                  ? "border-accent/60 bg-accent/15 ring-1 ring-accent/35"
                  : isToday
                    ? "border-accent/40 bg-accent/10"
                    : "border-line/70 bg-chip"
              }`}
            >
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                  isToday || isSelected ? "text-accent" : "text-muted"
                }`}
              >
                {isToday ? "Today" : formatWeekday(d.date)}
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    isSelected ? "rotate-180" : ""
                  }`}
                />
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
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {selectedDay && selectedInfo && (
          <motion.div
            key={selectedDay.date}
            id={DETAIL_ID}
            role="region"
            aria-label={`Details for ${formatWeekday(selectedDay.date, "long")}, ${formatMonthDay(selectedDay.date)}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-2xl border border-line/70 bg-chip p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-ink">
                    {formatWeekday(selectedDay.date, "long")},{" "}
                    {formatMonthDay(selectedDay.date)}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {selectedInfo.label}
                    <span className="mx-1.5 text-faint">·</span>
                    H {highs[selectedIdx]}° / L {lows[selectedIdx]}°
                    <span className="mx-1.5 text-faint">·</span>
                    UV {Math.round(selectedDay.uv)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  aria-label="Collapse day details"
                  title="Collapse"
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-chip text-muted transition hover:bg-accent/15 hover:text-ink"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl border border-line/60 bg-ink/5 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                    <Droplet size={12} className="shrink-0 text-accent" />
                    Rain
                  </p>
                  <p className="mt-1 font-display text-base font-semibold tabular-nums text-ink">
                    {Math.round(selectedDay.pop)}%
                  </p>
                  <p className="text-[11px] text-muted">
                    {precipitationText(selectedDay.precipSum)} total
                  </p>
                </div>

                <div className="rounded-xl border border-line/60 bg-ink/5 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                    <Wind size={12} className="shrink-0 text-accent" />
                    Wind
                  </p>
                  <p className="mt-1 font-display text-base font-semibold tabular-nums text-ink">
                    {windText(selectedDay.windMax)}
                  </p>
                  <p className="text-[11px] text-muted">
                    Gusts {windText(selectedDay.windGusts)}
                  </p>
                </div>

                <div className="rounded-xl border border-line/60 bg-ink/5 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                    <Sunrise size={12} className="shrink-0 text-accent" />
                    Sunrise
                  </p>
                  <p className="mt-1 font-display text-base font-semibold tabular-nums text-ink">
                    {formatClockFromWall(selectedDay.sunrise, timeFormat)}
                  </p>
                  <p className="text-[11px] text-muted">Local time</p>
                </div>

                <div className="rounded-xl border border-line/60 bg-ink/5 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">
                    <Sunset size={12} className="shrink-0 text-accent" />
                    Sunset
                  </p>
                  <p className="mt-1 font-display text-base font-semibold tabular-nums text-ink">
                    {formatClockFromWall(selectedDay.sunset, timeFormat)}
                  </p>
                  <p className="text-[11px] text-muted">Local time</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Hourly
                  <span className="ml-1.5 font-normal normal-case tracking-normal text-faint">
                    local time · wind in {windSpeedUnit(windUnit)}
                  </span>
                </p>

                {selectedHours.length > 0 ? (
                  <div
                    role="region"
                    aria-label={`Hourly forecast for ${formatWeekday(selectedDay.date, "long")}`}
                    className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1"
                  >
                    {selectedHours.map((h) => {
                      const hInfo = describeWeather(h.code, h.isDay);
                      const pop = Math.round(h.pop);
                      return (
                        <div
                          key={h.time}
                          className="flex w-[72px] shrink-0 flex-col items-center gap-1 rounded-xl border border-line/60 bg-ink/5 px-1.5 py-2 text-center"
                          title={`${hInfo.label} · ${formatHour(h.time, timeFormat)} · wind ${windDirLabel(h.windDirection)} ${windText(h.windSpeed)}`}
                        >
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                            {formatHour(h.time, timeFormat)}
                          </span>
                          <WeatherIcon name={hInfo.icon} className="h-8 w-8" />
                          <span className="font-display text-sm font-semibold tabular-nums text-ink">
                            {roundTemp(h.temp, unit)}°
                          </span>
                          <span
                            className={`flex items-center gap-0.5 text-[10px] tabular-nums ${
                              pop >= 15 ? "text-accent" : "text-faint"
                            }`}
                          >
                            <Droplet size={9} className="fill-current" />
                            {pop}%
                          </span>
                          <span className="flex items-center gap-0.5 text-[10px] tabular-nums text-muted">
                            <Wind size={9} className="shrink-0" />
                            {toWindSpeed(h.windSpeed, windUnit).toFixed(windDec)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted">
                    Hourly details aren't available for this day.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
