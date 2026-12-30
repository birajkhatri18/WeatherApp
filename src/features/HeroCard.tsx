import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Droplets, MapPin, Moon, Share2, Star, Sun, Wind } from "lucide-react";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { GlassCard } from "../components/GlassCard";
import { WeatherIcon } from "../components/WeatherIcon";
import { useNow } from "../hooks/useNow";
import type { ForecastResponse } from "../lib/api";
import {
  countryFlag,
  cityLocalDate,
  formatCityClock,
  formatCityDate,
  formatClockFromWall,
} from "../lib/format";
import type { Place } from "../lib/types";
import {
  currentDayPeriod,
  currentExtras,
  dailyPoints,
  describeWeather,
  localDayIndex,
  roundTemp,
  tempUnit,
  toWindSpeed,
  uvBand,
  windDecimals,
  windSpeedUnit,
  type UnitSystem,
} from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

interface HeroCardProps {
  place: Place;
  data: ForecastResponse;
  unit: UnitSystem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShare: () => void;
}

const iconButton =
  "grid size-11 shrink-0 place-items-center rounded-full border border-line bg-chip text-muted transition hover:scale-105 hover:bg-accent/15 hover:text-ink active:scale-95";

/**
 * Live city clock with a day/night chip derived from the city's local time
 * and that day's sunrise/sunset. Kept as its own component so the one-second
 * tick only re-renders this paragraph instead of the whole hero card.
 */
function CityClock({
  data,
  isCurrentLocation,
}: {
  data: ForecastResponse;
  isCurrentLocation?: boolean;
}) {
  const now = useNow(1000);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const local = cityLocalDate(data.utc_offset_seconds, now);
  const period = currentDayPeriod(data, now);
  const PeriodIcon = period.isDay ? Sun : Moon;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm tabular-nums text-muted">
      <span>
        {formatCityClock(local, timeFormat)}
        <span className="mx-1.5 text-faint">·</span>
        {formatCityDate(local)}
      </span>
      <span
        title={
          period.riseISO && period.setISO
            ? period.isDay
              ? `Daytime in local time · sunset at ${formatClockFromWall(period.setISO, timeFormat)}`
              : `Nighttime in local time · sunrise at ${formatClockFromWall(period.riseISO, timeFormat)}`
            : period.isDay
              ? "Daytime in local time"
              : "Nighttime in local time"
        }
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink ${
          period.isDay
            ? "border-amber-400/45 bg-amber-400/10"
            : "border-indigo-400/45 bg-indigo-400/10"
        }`}
      >
        <PeriodIcon
          size={11}
          aria-hidden="true"
          className={
            period.isDay
              ? "shrink-0 text-amber-500"
              : "shrink-0 text-indigo-400"
          }
        />
        {period.isDay ? "Day" : "Night"}
      </span>
      {isCurrentLocation && (
        <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
          Your location
        </span>
      )}
    </p>
  );
}

function HeroChip({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-line bg-chip px-3 py-1.5 text-xs font-medium text-muted">
      <Icon size={13} className="shrink-0 text-accent" />
      <span>{children}</span>
    </span>
  );
}

export function HeroCard({
  place,
  data,
  unit,
  isFavorite,
  onToggleFavorite,
  onShare,
}: HeroCardProps) {
  const windUnit = useAppStore((s) => s.windUnit);
  const current = data.current;
  const isDay = current.is_day === 1;
  const info = describeWeather(current.weather_code, isDay);
  const extras = currentExtras(data);
  const days = dailyPoints(data);
  const todayIdx = localDayIndex(data, data.utc_offset_seconds);
  const today = days[todayIdx >= 0 ? todayIdx : 0];

  const temp = roundTemp(current.temperature_2m, unit);
  const feels = roundTemp(current.apparent_temperature, unit);
  const hi = today ? roundTemp(today.tMax, unit) : temp;
  const lo = today ? roundTemp(today.tMin, unit) : temp;
  const pop = today ? Math.round(today.pop) : 0;
  const wind = toWindSpeed(current.wind_speed_10m, windUnit).toFixed(
    windDecimals(windUnit),
  );
  const uvInfo = uvBand(extras.uvToday);

  const flag = countryFlag(place.countryCode);
  const region = [place.admin1, place.country].filter(Boolean).join(", ");

  return (
    <GlassCard className="flex h-full flex-col overflow-hidden p-5 sm:p-7 lg:p-8">
      {/* Ambient accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full opacity-40 blur-3xl sm:size-96"
        style={{
          background:
            "radial-gradient(circle, var(--c-accent-raw), transparent 65%)",
        }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <MapPin size={13} className="shrink-0 text-accent" />
            <span className="truncate">{region || "Weather"}</span>
            {flag && <span className="shrink-0 text-sm leading-none">{flag}</span>}
          </p>
          <h1 className="mt-1.5 truncate font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {place.name}
          </h1>
          <CityClock
            data={data}
            isCurrentLocation={place.isCurrentLocation}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onShare}
            aria-label={`Share the weather for ${place.name}`}
            title="Share this city's weather"
            className={iconButton}
          >
            <Share2 size={18} />
          </button>
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remove ${place.name} from saved places`
                : `Save ${place.name} to saved places`
            }
            title={isFavorite ? "Remove from saved places" : "Save this place"}
            className={iconButton}
          >
            <Star
              size={19}
              className={
                isFavorite
                  ? "fill-amber-300 text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.55)]"
                  : "text-muted"
              }
            />
          </button>
        </div>
      </div>

      <div className="relative mt-4 flex flex-1 items-center justify-between gap-2 sm:mt-6">
        <div className="min-w-0">
          <div className="flex items-start font-display font-light leading-[0.9] tracking-tight text-ink">
            <AnimatedNumber
              value={temp}
              className="text-[5rem] sm:text-[6.5rem] xl:text-[7.25rem]"
            />
            <span className="mt-1.5 text-2xl font-normal text-muted sm:mt-3 sm:text-4xl">
              {tempUnit(unit)}
            </span>
          </div>
          <p className="mt-3 text-lg font-medium text-ink sm:mt-4 sm:text-xl">
            {info.label}
          </p>
          <p className="mt-1 text-sm text-muted">
            Feels like <span className="font-medium text-ink">{feels}°</span>
            <span className="mx-1.5 text-faint">·</span>
            H {hi}° <span className="text-faint">/</span> L {lo}°
          </p>
        </div>

        <WeatherIcon
          name={info.icon}
          className="h-28 w-28 shrink-0 drop-shadow-[0_16px_28px_rgba(2,8,24,0.35)] sm:h-40 sm:w-40 xl:h-48 xl:w-48"
        />
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-2 sm:mt-6">
        <HeroChip icon={Droplets}>
          <span className="font-semibold tabular-nums text-ink">{pop}%</span>{" "}
          chance of rain
        </HeroChip>
        <HeroChip icon={Wind}>
          <span className="font-semibold tabular-nums text-ink">
            {wind} {windSpeedUnit(windUnit)}
          </span>{" "}
          wind
        </HeroChip>
        <HeroChip icon={Sun}>
          <span className="font-semibold text-ink">
            UV {Math.round(extras.uvToday)}
          </span>
          <span className="text-faint"> · </span>
          {uvInfo.label}
        </HeroChip>
      </div>
    </GlassCard>
  );
}
