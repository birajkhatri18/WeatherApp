import { Leaf } from "lucide-react";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { CardHeader } from "../components/CardHeader";
import { GlassCard } from "../components/GlassCard";
import { useAirQuality } from "../hooks/useWeather";
import type { AirQualityResponse } from "../lib/api";
import type { Place } from "../lib/types";
import { aqiBand } from "../lib/weather";

const RING_R = 48;
const RING_C = 2 * Math.PI * RING_R;

function fmtPollutant(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return v.toFixed(0);
  return v.toFixed(1);
}

function PollutantRow({ label, value }: { label: string; value: number | null | undefined }) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-line/60 pb-1.5 last:border-0 last:pb-0">
      <span className="text-xs text-muted">{label}</span>
      <span className="text-sm font-semibold tabular-nums text-ink">
        {fmtPollutant(value)}
        <span className="ml-0.5 text-[10px] font-normal text-faint">µg/m³</span>
      </span>
    </div>
  );
}

function AqiBody({ air }: { air: AirQualityResponse }) {
  const aqi = air.current?.european_aqi;
  if (aqi === null || aqi === undefined || Number.isNaN(aqi)) {
    return (
      <p className="mt-5 text-sm text-muted">
        Air quality data isn't available for this location right now.
      </p>
    );
  }
  const band = aqiBand(aqi);
  const frac = Math.min(1, Math.max(0, aqi / 100));

  return (
    <div className="mt-4 flex flex-1 flex-col justify-center">
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="relative grid size-28 shrink-0 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
            <circle
              cx="60"
              cy="60"
              r={RING_R}
              fill="none"
              stroke="var(--track)"
              strokeWidth="9"
            />
            <circle
              cx="60"
              cy="60"
              r={RING_R}
              fill="none"
              stroke={band.color}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C * (1 - frac)}
              transform="rotate(-90 60 60)"
              style={{
                transition:
                  "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.4s ease",
              }}
            />
          </svg>
          <div className="text-center">
            <div className="font-display text-3xl font-semibold leading-none text-ink">
              <AnimatedNumber value={aqi} />
            </div>
            <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-faint">
              EAQI
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <PollutantRow label="PM2.5" value={air.current.pm2_5} />
          <PollutantRow label="PM10" value={air.current.pm10} />
          <PollutantRow label="NO₂" value={air.current.nitrogen_dioxide} />
          <PollutantRow label="O₃" value={air.current.ozone} />
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">{band.advice}</p>
    </div>
  );
}

export function AqiCard({ place }: { place: Place }) {
  const air = useAirQuality(place);

  const badge = air.data ? (
    (() => {
      const aqi = air.data.current?.european_aqi;
      if (aqi === null || aqi === undefined || Number.isNaN(aqi)) return null;
      const band = aqiBand(aqi);
      return (
        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-ink"
          style={{
            backgroundColor: `color-mix(in oklab, ${band.color} 20%, transparent)`,
          }}
        >
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: band.color }}
          />
          {band.label}
        </span>
      );
    })()
  ) : null;

  return (
    <GlassCard className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader
        icon={Leaf}
        title="Air quality"
        sub="European AQI · current hour"
        right={badge}
      />

      {air.data ? (
        <AqiBody air={air.data} />
      ) : air.isError ? (
        <p className="mt-5 text-sm text-muted">
          Air quality data isn't available for this location right now.
        </p>
      ) : (
        <div className="mt-5 flex flex-1 items-center gap-5" aria-hidden="true">
          <div className="skeleton size-28 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-5/6" />
            <div className="skeleton h-3.5 w-4/6" />
            <div className="skeleton h-3.5 w-3/4" />
          </div>
        </div>
      )}
    </GlassCard>
  );
}
