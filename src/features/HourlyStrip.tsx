import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Droplet } from "lucide-react";
import { CardHeader } from "../components/CardHeader";
import { GlassCard } from "../components/GlassCard";
import { WeatherIcon } from "../components/WeatherIcon";
import type { ForecastResponse } from "../lib/api";
import { formatHour } from "../lib/format";
import {
  describeWeather,
  nextHours,
  roundTemp,
  type UnitSystem,
} from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

const CELL_W = 78;
const CHART_H = 214;
const PLOT_TOP = 106;
const PLOT_BOTTOM = 170;

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

interface HourlyStripProps {
  data: ForecastResponse;
  unit: UnitSystem;
}

export function HourlyStrip({ data, unit }: HourlyStripProps) {
  const points = nextHours(data, 24);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const scrollRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lineGrad = `hour-line-${uid}`;
  const areaGrad = `hour-area-${uid}`;
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, points.length]);

  if (points.length === 0) return null;

  const temps = points.map((p) => roundTemp(p.temp, unit));
  const maxT = Math.max(...temps);
  const minT = Math.min(...temps);
  const midY = (PLOT_TOP + PLOT_BOTTOM) / 2;
  const yFor = (t: number) =>
    maxT === minT
      ? midY
      : PLOT_TOP + ((maxT - t) / (maxT - minT)) * (PLOT_BOTTOM - PLOT_TOP);

  const W = points.length * CELL_W;
  const pts = temps.map((t, i) => ({ x: i * CELL_W + CELL_W / 2, y: yFor(t) }));
  const lineD = smoothPath(pts);
  // Extend the fill to both edges of the scroll canvas rather than stopping
  // under the first/last cell's centre, so there is no blank strip on the right.
  const areaBottom = PLOT_BOTTOM + 14;
  const areaD =
    pts.length > 1
      ? `${lineD} L ${W.toFixed(1)} ${areaBottom.toFixed(1)} L 0 ${areaBottom.toFixed(1)} Z`
      : "";

  const scrollBy = (dir: number) =>
    scrollRef.current?.scrollBy({
      left: dir * CELL_W * 6,
      behavior: "smooth",
    });

  return (
    <GlassCard className="overflow-hidden p-5 sm:p-6">
        <CardHeader
          icon={Clock}
          title="Hourly forecast"
          sub="Next 24 hours · local time"
          right={
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                disabled={!canLeft}
                aria-label="Scroll to earlier hours"
                className="grid size-8 place-items-center rounded-full border border-line bg-chip text-muted transition hover:bg-accent/15 hover:text-ink active:scale-95 disabled:opacity-40 disabled:hover:bg-chip disabled:hover:text-muted disabled:active:scale-100"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                disabled={!canRight}
                aria-label="Scroll to later hours"
                className="grid size-8 place-items-center rounded-full border border-line bg-chip text-muted transition hover:bg-accent/15 hover:text-ink active:scale-95 disabled:opacity-40 disabled:hover:bg-chip disabled:hover:text-muted disabled:active:scale-100"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          }
        />

        <div
          ref={scrollRef}
          onScroll={updateArrows}
          tabIndex={0}
          role="region"
          aria-label="Hourly forecast for the next 24 hours"
          className="no-scrollbar mt-4 overflow-x-auto overscroll-x-contain"
          style={{ scrollSnapType: "x proximity" }}
        >
          <div className="relative" style={{ width: W, height: CHART_H }}>
            <svg
              width={W}
              height={CHART_H}
              viewBox={`0 0 ${W} ${CHART_H}`}
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={lineGrad} x1="0" y1="0" x2="1" y2="0">
                  <stop
                    offset="0%"
                    stopColor="var(--c-accent-raw)"
                    stopOpacity="0.65"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--c-accent-raw)"
                    stopOpacity="0.95"
                  />
                </linearGradient>
                <linearGradient id={areaGrad} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--c-accent-raw)"
                    stopOpacity="0.18"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--c-accent-raw)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>
              {areaD && <path d={areaD} fill={`url(#${areaGrad})`} />}
              <path
                d={lineD}
                fill="none"
                stroke={`url(#${lineGrad})`}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {points.map((p, i) => {
              const info = describeWeather(p.code, p.isDay);
              const isNow = i === 0;
              const pop = Math.round(p.pop);
              return (
                <div
                  key={p.time}
                  className="absolute top-0 h-full"
                  style={{ left: i * CELL_W, width: CELL_W }}
                >
                  {isNow && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0.5 inset-y-1 rounded-2xl border border-accent/35 bg-accent/10"
                    />
                  )}
                  <span
                    className={`absolute inset-x-0 top-2.5 text-center text-[11px] font-semibold uppercase tracking-wider ${
                      isNow ? "text-accent" : "text-muted"
                    }`}
                  >
                    {isNow ? "Now" : formatHour(p.time, timeFormat)}
                  </span>
                  <WeatherIcon
                    name={info.icon}
                    className="absolute left-1/2 top-8 h-10 w-10 -translate-x-1/2"
                  />
                  <span
                    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-sm font-semibold tabular-nums text-ink"
                    style={{ top: pts[i].y }}
                  >
                    {temps[i]}°
                  </span>
                  {pop >= 15 && (
                    <span className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-0.5 text-[11px] font-medium text-accent">
                      <Droplet size={10} className="fill-current" />
                      {pop}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
    </GlassCard>
  );
}
