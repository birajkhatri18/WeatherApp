import { CloudOff, Loader2, RefreshCw } from "lucide-react";
import { GlassCard } from "./GlassCard";

/** Full-page placeholder while the initial city is being resolved. */
export function BootSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid min-h-[58vh] place-items-center px-4"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="glass grid size-16 place-items-center rounded-3xl">
          <Loader2 size={26} className="animate-spin text-accent" />
        </div>
        <div>
          <p className="font-display text-lg font-medium text-ink">
            Checking the skies…
          </p>
          <p className="mt-0.5 text-sm text-muted">
            Finding your city and latest conditions
          </p>
        </div>
      </div>
    </div>
  );
}

/** Bento-shaped shimmer that mirrors the dashboard layout. */
export function WeatherSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading weather"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
    >
      <span className="sr-only">Loading weather…</span>

      {/* Hero */}
      <GlassCard
        interactive={false}
        className="flex min-h-[360px] flex-col p-5 sm:p-7 lg:col-span-7 lg:row-span-2 lg:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="skeleton h-3 w-36" />
            <div className="skeleton h-8 w-52" />
            <div className="skeleton h-3.5 w-44" />
          </div>
          <div className="skeleton size-11 rounded-full" />
        </div>
        <div className="mt-8 flex flex-1 items-center justify-between gap-4">
          <div className="space-y-4">
            <div className="skeleton h-24 w-48 rounded-3xl sm:h-28 sm:w-60" />
            <div className="skeleton h-5 w-36" />
            <div className="skeleton h-3.5 w-48" />
          </div>
          <div className="skeleton size-28 shrink-0 rounded-full sm:size-40" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          <div className="skeleton h-8 w-32 rounded-full" />
          <div className="skeleton h-8 w-28 rounded-full" />
          <div className="skeleton h-8 w-36 rounded-full" />
        </div>
      </GlassCard>

      {/* Sun arc */}
      <GlassCard
        interactive={false}
        className="flex min-h-[260px] flex-col p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="skeleton size-8 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-3 w-40" />
          </div>
        </div>
        <div className="mt-5 flex flex-1 flex-col items-center justify-center gap-4">
          <div className="skeleton h-24 w-56 rounded-t-full rounded-b-2xl sm:w-64" />
          <div className="flex w-full items-center justify-between gap-4">
            <div className="skeleton h-8 w-16" />
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-8 w-16" />
          </div>
        </div>
      </GlassCard>

      {/* Air quality */}
      <GlassCard
        interactive={false}
        className="flex min-h-[240px] flex-col p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="skeleton size-8 rounded-xl" />
            <div className="space-y-1.5">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-3 w-36" />
            </div>
          </div>
          <div className="skeleton h-6 w-20 rounded-full" />
        </div>
        <div className="mt-5 flex items-center gap-5">
          <div className="skeleton size-28 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-5/6" />
            <div className="skeleton h-3.5 w-4/6" />
            <div className="skeleton h-3.5 w-3/4" />
          </div>
        </div>
      </GlassCard>

      {/* Hourly */}
      <GlassCard
        interactive={false}
        className="p-5 sm:p-6 lg:col-span-12"
      >
        <div className="flex items-center gap-2.5">
          <div className="skeleton size-8 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-36" />
            <div className="skeleton h-3 w-44" />
          </div>
        </div>
        <div className="mt-6 flex gap-6 overflow-hidden">
          {Array.from({ length: 9 }, (_, i) => (
            <div
              key={i}
              className="flex shrink-0 flex-col items-center gap-3"
            >
              <div className="skeleton h-3 w-9" />
              <div className="skeleton size-10 rounded-full" />
              <div className="skeleton h-3.5 w-8" />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Daily */}
      <GlassCard
        interactive={false}
        className="p-5 sm:p-6 lg:col-span-12"
      >
        <div className="flex items-center gap-2.5">
          <div className="skeleton size-8 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton h-4 w-36" />
            <div className="skeleton h-3 w-56" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-2.5 rounded-2xl border border-line/70 bg-chip px-3 py-4 last:hidden sm:last:flex"
            >
              <div className="skeleton h-3 w-10" />
              <div className="skeleton size-10 rounded-full" />
              <div className="skeleton h-3 w-16" />
              <div className="skeleton h-2.5 w-20" />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Detail tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:col-span-12 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <GlassCard
            key={i}
            interactive={false}
            className="flex min-h-[132px] flex-col p-4 sm:p-5"
          >
            <div className="flex items-center gap-2">
              <div className="skeleton size-7 rounded-lg" />
              <div className="skeleton h-3 w-16" />
            </div>
            <div className="skeleton mt-4 h-7 w-20" />
            <div className="skeleton mt-3 h-1.5 w-full" />
            <div className="skeleton mt-3 h-3 w-24" />
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

interface ErrorStateProps {
  placeName?: string;
  onRetry: () => void;
  retrying?: boolean;
}

/** Friendly failure panel with a retry button. */
export function ErrorState({ placeName, onRetry, retrying }: ErrorStateProps) {
  return (
    <GlassCard
      interactive={false}
      className="mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center sm:px-10"
    >
      <span className="grid size-16 place-items-center rounded-3xl border border-line bg-chip text-accent">
        <CloudOff size={28} />
      </span>
      <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">
        We couldn't load the forecast
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {placeName ? `The weather service didn't answer for ${placeName}. ` : ""}
        Check your connection and try again — your saved places are still here.
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-contrast shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-60"
      >
        <RefreshCw size={15} className={retrying ? "animate-spin" : ""} />
        {retrying ? "Trying again…" : "Try again"}
      </button>
    </GlassCard>
  );
}
