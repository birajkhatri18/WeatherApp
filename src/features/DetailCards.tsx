import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUp,
  Cloud,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
} from "lucide-react";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { GlassCard } from "../components/GlassCard";
import type { ForecastResponse } from "../lib/api";
import { clamp } from "../lib/format";
import { fadeUp, staggerFast } from "../lib/motion";
import {
  cloudLabel,
  currentExtras,
  dewComfort,
  humidityComfort,
  localDayIndex,
  precipUnit,
  pressureDecimals,
  pressureLabel,
  pressureUnitLabel,
  roundTemp,
  toDisplayDistance,
  toDisplayPrecip,
  toDisplayPressure,
  toWindSpeed,
  uvBand,
  visibilityLabel,
  windDecimals,
  windDirLabel,
  windSpeedUnit,
  type UnitSystem,
} from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

interface StatProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  suffix?: string;
  sub: ReactNode;
  barPct?: number;
  barColor?: string;
}

function Stat({ icon: Icon, label, value, suffix, sub, barPct, barColor }: StatProps) {
  return (
    <motion.div variants={fadeUp} className="h-full">
      <GlassCard className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-line bg-chip text-accent">
            <Icon size={14} />
          </span>
          <span className="truncate">{label}</span>
        </div>

        <div className="mt-3 flex items-baseline gap-1.5 font-display text-3xl font-medium leading-none tracking-tight text-ink">
          <span className="tabular-nums">{value}</span>
          {suffix && (
            <span className="text-sm font-normal text-muted">{suffix}</span>
          )}
        </div>

        {typeof barPct === "number" && (
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "var(--track)" }}
            aria-hidden="true"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${clamp(barPct, 0, 100).toFixed(1)}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
              className="h-full rounded-full"
              style={{ background: barColor ?? "var(--c-accent-raw)" }}
            />
          </div>
        )}

        <div className="mt-2.5 text-xs leading-relaxed text-muted">{sub}</div>
      </GlassCard>
    </motion.div>
  );
}

interface DetailCardsProps {
  data: ForecastResponse;
  unit: UnitSystem;
}

export function DetailCards({ data, unit }: DetailCardsProps) {
  const windUnit = useAppStore((s) => s.windUnit);
  const pressureUnit = useAppStore((s) => s.pressureUnit);
  const cur = data.current;
  const extras = currentExtras(data);

  const humidity = Math.round(cur.relative_humidity_2m);
  const windDec = windDecimals(windUnit);
  const windSpeed = toWindSpeed(cur.wind_speed_10m, windUnit);
  const gusts = toWindSpeed(cur.wind_gusts_10m, windUnit).toFixed(windDec);
  const dir = windDirLabel(cur.wind_direction_10m);
  const pressure = toDisplayPressure(cur.pressure_msl, pressureUnit);
  const pressureUnitText = pressureUnitLabel(pressureUnit);
  const clouds = Math.round(cur.cloud_cover);
  const uv = extras.uvToday;
  const uvInfo = uvBand(uv);
  const dew = extras.dewPoint;
  const visMeters = extras.visibility;

  const visValue =
    visMeters === null ? null : toDisplayDistance(visMeters, unit);

  const pUnit = precipUnit(unit);
  const precipNow = toDisplayPrecip(cur.precipitation ?? 0, unit);
  const dayIdx = localDayIndex(data, data.utc_offset_seconds);
  const todayIdx = dayIdx >= 0 ? dayIdx : 0;
  const precipToday = toDisplayPrecip(
    data.daily.precipitation_sum?.[todayIdx] ?? 0,
    unit,
  );
  const precipDecimals = unit === "metric" ? 1 : 2;
  const todayPop = Math.round(
    clamp(data.daily.precipitation_probability_max?.[todayIdx] ?? 0, 0, 100),
  );

  return (
    <motion.div
      variants={staggerFast}
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4"
    >
      <Stat
        icon={Droplets}
        label="Humidity"
        value={<AnimatedNumber value={humidity} />}
        suffix="%"
        barPct={humidity}
        barColor="#38bdf8"
        sub={humidityComfort(humidity)}
      />

      <Stat
        icon={Thermometer}
        label="Dew point"
        value={
          dew === null ? (
            "—"
          ) : (
            <AnimatedNumber value={roundTemp(dew, unit)} />
          )
        }
        suffix={dew === null ? undefined : "°"}
        sub={dew === null ? "Not reported" : dewComfort(dew)}
      />

      <Stat
        icon={Wind}
        label="Wind"
        value={<AnimatedNumber value={windSpeed} decimals={windDec} />}
        suffix={windSpeedUnit(windUnit)}
        sub={
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="inline-flex items-center gap-1">
              <ArrowUp
                size={12}
                className="shrink-0 text-accent"
                style={{
                  transform: `rotate(${(cur.wind_direction_10m + 180) % 360}deg)`,
                }}
                aria-hidden="true"
              />
              From {dir}
            </span>
            <span className="text-faint">·</span>
            <span>
              Gusts {gusts} {windSpeedUnit(windUnit)}
            </span>
          </span>
        }
      />

      <Stat
        icon={Gauge}
        label="Pressure"
        value={
          <AnimatedNumber
            value={pressure}
            decimals={pressureDecimals(pressureUnit)}
          />
        }
        suffix={pressureUnitText}
        sub={pressureLabel(cur.pressure_msl)}
      />

      <Stat
        icon={Eye}
        label="Visibility"
        value={
          visValue === null ? (
            "—"
          ) : (
            <AnimatedNumber
              value={visValue}
              decimals={visValue < 10 ? 1 : 0}
            />
          )
        }
        suffix={visValue === null ? undefined : unit === "metric" ? "km" : "mi"}
        barPct={visMeters === null ? undefined : (visMeters / 24000) * 100}
        barColor="#a5b4fc"
        sub={visMeters === null ? "Not reported" : visibilityLabel(visMeters)}
      />

      <Stat
        icon={Sun}
        label="UV index"
        value={<AnimatedNumber value={Math.round(uv)} />}
        barPct={(uv / 11) * 100}
        barColor={uvInfo.color}
        sub={
          <>
            <span className="font-medium text-ink">{uvInfo.label}</span> ·{" "}
            {uvInfo.advice}
          </>
        }
      />

      <Stat
        icon={Cloud}
        label="Cloud cover"
        value={<AnimatedNumber value={clouds} />}
        suffix="%"
        barPct={clouds}
        barColor="#cbd5e1"
        sub={cloudLabel(clouds)}
      />

      <Stat
        icon={Umbrella}
        label="Precipitation"
        value={<AnimatedNumber value={precipNow} decimals={precipDecimals} />}
        suffix={pUnit}
        barPct={todayPop}
        barColor="#38bdf8"
        sub={
          <>
            Today{" "}
            <span className="font-medium text-ink">
              {precipToday.toFixed(precipDecimals)} {pUnit}
            </span>{" "}
            · {todayPop}% chance
          </>
        }
      />
    </motion.div>
  );
}
