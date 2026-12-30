import { useId } from "react";
import { Sunrise } from "lucide-react";
import { CardHeader } from "../components/CardHeader";
import { GlassCard } from "../components/GlassCard";
import { useNow } from "../hooks/useNow";
import type { ForecastResponse } from "../lib/api";
import { durationLabel } from "../lib/format";
import { localDayIndex, sunState } from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

const R = 120;
const CX = 140;
const CY = 126;
const ARC_LEN = Math.PI * R;

export function SunArcCard({ data }: { data: ForecastResponse }) {
  const now = useNow(30_000);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradId = `sun-arc-${uid}`;

  // Follow the city's current local date so the card stays correct when the
  // session crosses midnight, and use tomorrow's actual sunrise for the
  // after-sunset countdown when it's available.
  const dayIdx = localDayIndex(data, data.utc_offset_seconds, now);
  const activeDay = dayIdx >= 0 ? dayIdx : 0;
  const state = sunState(
    data.daily.sunrise?.[activeDay],
    data.daily.sunset?.[activeDay],
    data.utc_offset_seconds,
    now,
    dayIdx >= 0 ? data.daily.sunrise?.[dayIdx + 1] : undefined,
    timeFormat,
  );

  const progress = Math.min(1, Math.max(0, state.progress));
  const theta = Math.PI * (1 - progress);
  const sx = CX + R * Math.cos(theta);
  const sy = CY - R * Math.sin(theta);
  const dim = state.phase !== "day";

  return (
    <GlassCard className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader
        icon={Sunrise}
        title="Sun & daylight"
        sub={`${durationLabel(state.daylightMinutes)} of daylight today`}
      />

      <div className="mt-2 flex flex-1 flex-col justify-center">
        <svg
          viewBox="0 0 280 150"
          className="mx-auto w-full max-w-[340px] overflow-visible"
          role="img"
          aria-label={`Sun path: ${state.message}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>

          {/* Horizon */}
          <line
            x1="6"
            y1={CY}
            x2="274"
            y2={CY}
            stroke="var(--track)"
            strokeWidth="1.5"
            strokeDasharray="3 6"
            strokeLinecap="round"
          />

          {/* Full arc track */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke="var(--track)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Travelled portion */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={ARC_LEN}
            strokeDashoffset={ARC_LEN * (1 - progress)}
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />

          {/* Horizon endpoints */}
          <circle cx={CX - R} cy={CY} r="4.5" fill="#fde68a" opacity="0.9" />
          <circle cx={CX + R} cy={CY} r="4.5" fill="#fb923c" opacity="0.9" />

          {/* Sun marker */}
          <g
            style={{
              transform: `translate(${(sx - CX).toFixed(2)}px, ${(sy - CY).toFixed(2)}px)`,
              transition: "transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <circle
              cx={CX}
              cy={CY}
              r="16"
              fill="#fde68a"
              opacity={dim ? 0.1 : 0.25}
            />
            <circle
              cx={CX}
              cy={CY}
              r="6.5"
              fill="#fde047"
              stroke="#fff8dc"
              strokeWidth="1.5"
              opacity={dim ? 0.5 : 1}
            />
          </g>
        </svg>

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="text-left">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Sunrise
            </p>
            <p className="font-display text-lg font-medium tabular-nums text-ink">
              {state.riseLabel}
            </p>
          </div>
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-sm font-medium text-ink">
              {state.message}
            </p>
            <p className="text-xs text-muted">
              {state.phase === "day"
                ? "The sun is up right now"
                : state.phase === "before"
                  ? "Before sunrise"
                  : "After sunset"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Sunset
            </p>
            <p className="font-display text-lg font-medium tabular-nums text-ink">
              {state.setLabel}
            </p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
