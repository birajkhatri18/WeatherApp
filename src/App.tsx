import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useQueryClient } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";
import { BootSkeleton, ErrorState, WeatherSkeleton } from "./components/Skeletons";
import { Toast } from "./components/Toast";
import { AqiCard } from "./features/AqiCard";
import { DailyStrip } from "./features/DailyStrip";
import { DetailCards } from "./features/DetailCards";
import { FavoritesBar } from "./features/FavoritesBar";
import { HeroCard } from "./features/HeroCard";
import { HourlyStrip } from "./features/HourlyStrip";
import { SunArcCard } from "./features/SunArcCard";
import { TopBar } from "./features/TopBar";
import { useNow } from "./hooks/useNow";
import { useOnline } from "./hooks/useOnline";
import { useResolvedTheme } from "./hooks/useResolvedTheme";
import { useForecast } from "./hooks/useWeather";
import type { ForecastResponse } from "./lib/api";
import { timeAgo } from "./lib/format";
import { getBrowserPosition, placeFromCoords } from "./lib/geolocate";
import { fadeUp, stagger } from "./lib/motion";
import { DEFAULT_PLACE, type Place } from "./lib/types";
import { readCityParam, resolveCityParam, writeCityToUrl } from "./lib/url";
import {
  describeWeather,
  SCENE_ACCENT,
  skyPresetFor,
  type UnitSystem,
} from "./lib/weather";
import { SKY_PRESETS, skyConfigFor } from "./sky/presets";
import { SkyScene } from "./sky/SkyScene";
import { useAppStore } from "./store/useAppStore";

const DEFAULT_ACCENT = "#7cc4ff";
const FADE = { duration: 0.22, ease: "easeOut" as const };

interface DashboardProps {
  place: Place;
  data: ForecastResponse;
  unit: UnitSystem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShare: () => void;
}

function Dashboard({
  place,
  data,
  unit,
  isFavorite,
  onToggleFavorite,
  onShare,
}: DashboardProps) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
    >
      <motion.div variants={fadeUp} className="lg:col-span-7 lg:row-span-2">
        <HeroCard
          place={place}
          data={data}
          unit={unit}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          onShare={onShare}
        />
      </motion.div>

      <motion.div variants={fadeUp} className="lg:col-span-5">
        <SunArcCard data={data} />
      </motion.div>

      <motion.div variants={fadeUp} className="lg:col-span-5">
        <AqiCard place={place} />
      </motion.div>

      <motion.div variants={fadeUp} className="lg:col-span-12">
        <HourlyStrip data={data} unit={unit} />
      </motion.div>

      <motion.div variants={fadeUp} className="lg:col-span-12">
        <DailyStrip data={data} unit={unit} />
      </motion.div>

      <div className="lg:col-span-12">
        <DetailCards data={data} unit={unit} />
      </div>
    </motion.div>
  );
}

/** "Updated 2 min ago" caption that ticks on its own. */
function UpdatedLabel({ updatedAt }: { updatedAt: number }) {
  const now = useNow(30_000);
  if (!updatedAt) return null;
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="text-faint">
        ·
      </span>
      <span>Updated {timeAgo(updatedAt, now)}</span>
    </span>
  );
}

function copyTextFallback(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const unit = useAppStore((s) => s.unit);
  const setPlace = useAppStore((s) => s.setPlace);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const showToast = useAppStore((s) => s.showToast);

  /** The city currently on screen. Null until the boot resolver finishes. */
  const [activePlace, setActivePlace] = useState<Place | null>(null);
  const [locating, setLocating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const online = useOnline();
  const queryClient = useQueryClient();
  const forecast = useForecast(activePlace);
  const resolvedTheme = useResolvedTheme(forecast.data);

  /**
   * Set as soon as the user picks a city or presses locate. The boot resolver
   * checks this after every await so a slow geolocation or URL lookup can
   * never overwrite an explicit choice.
   */
  const explicitChoiceRef = useRef(false);

  /**
   * Incremented on every locate request and whenever the user picks a city,
   * so a slow geolocation/reverse-geocode response from an earlier request
   * can never overwrite a newer choice.
   */
  const locateSeqRef = useRef(0);

  const activeId = activePlace?.id ?? "";
  const isFavorite = useAppStore((s) =>
    s.favorites.some((f) => f.id === activeId),
  );

  /* ---------------- boot: URL → saved → geolocation → default ---------------- */

  useEffect(() => {
    let cancelled = false;
    const stale = () => cancelled || explicitChoiceRef.current;

    async function boot(): Promise<void> {
      const param = readCityParam();

      if (param) {
        try {
          const found = await resolveCityParam(param);
          if (stale()) return;
          if (found) {
            setPlace(found);
            writeCityToUrl(found);
            setActivePlace(found);
            return;
          }
          showToast(
            `We couldn't find “${param.name}”. Showing another city instead.`,
            "error",
          );
        } catch {
          if (stale()) return;
          showToast("Location search is unavailable right now.", "error");
        }
        if (stale()) return;
      }

      const saved = useAppStore.getState().place;
      if (saved) {
        writeCityToUrl(saved);
        setActivePlace(saved);
        return;
      }

      try {
        const pos = await getBrowserPosition(7000);
        if (stale()) return;
        const here = await placeFromCoords(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        if (stale()) return;
        setPlace(here);
        writeCityToUrl(here);
        setActivePlace(here);
        return;
      } catch {
        /* permission denied, denied prompt, unavailable or timed out */
      }
      if (stale()) return;

      setPlace(DEFAULT_PLACE);
      writeCityToUrl(DEFAULT_PLACE);
      setActivePlace(DEFAULT_PLACE);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, [setPlace, showToast]);

  /* ---------------- city switching ---------------- */

  const selectPlace = useCallback(
    (place: Place) => {
      explicitChoiceRef.current = true;
      // Invalidate any in-flight locate request and stop its spinner.
      locateSeqRef.current += 1;
      setLocating(false);
      setPlace(place);
      writeCityToUrl(place);
      setActivePlace(place);
    },
    [setPlace],
  );

  const handleLocate = useCallback(async () => {
    if (locating) return;
    explicitChoiceRef.current = true;
    const requestId = locateSeqRef.current + 1;
    locateSeqRef.current = requestId;
    const isCurrent = () => requestId === locateSeqRef.current;
    setLocating(true);
    try {
      const pos = await getBrowserPosition(9000);
      if (!isCurrent()) return;
      const here = await placeFromCoords(
        pos.coords.latitude,
        pos.coords.longitude,
      );
      if (!isCurrent()) return;
      setPlace(here);
      writeCityToUrl(here);
      setActivePlace(here);
      showToast("Showing weather for your current location", "success");
    } catch (err) {
      if (isCurrent()) {
        showToast(
          err instanceof Error ? err.message : "Couldn't find your location.",
          "error",
        );
      }
    } finally {
      if (isCurrent()) setLocating(false);
    }
  }, [locating, setPlace, showToast]);

  const handleToggleFavorite = useCallback(() => {
    if (!activePlace) return;
    const added = toggleFavorite(activePlace);
    showToast(
      added
        ? `Saved ${activePlace.name} to your places`
        : `Removed ${activePlace.name} from saved places`,
      added ? "success" : "info",
    );
  }, [activePlace, toggleFavorite, showToast]);

  /* ---------------- theme, sky & accent ---------------- */

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        "content",
        resolvedTheme === "light" ? "#dbeafe" : "#0a1630",
      );
    }
  }, [resolvedTheme]);

  const sky = useMemo(() => {
    const cur = forecast.data?.current;
    if (!cur) return SKY_PRESETS.twilight;
    const info = describeWeather(cur.weather_code, cur.is_day === 1);
    return skyConfigFor(skyPresetFor(info.scene, cur.is_day === 1), info.intensity);
  }, [forecast.data?.current]);

  const accent = useMemo(() => {
    const cur = forecast.data?.current;
    if (!cur) return DEFAULT_ACCENT;
    return SCENE_ACCENT[describeWeather(cur.weather_code, cur.is_day === 1).scene];
  }, [forecast.data?.current]);

  useEffect(() => {
    document.documentElement.style.setProperty("--c-accent-raw", accent);
  }, [accent]);

  /* ---------------- actions ---------------- */

  const handleRefresh = useCallback(async () => {
    if (!activePlace || refreshing) return;
    setRefreshing(true);
    try {
      const result = await forecast.refetch();
      if (result.isError) {
        showToast(
          "Couldn't refresh the weather. Check your connection and try again.",
          "error",
        );
      }
      // Air quality lives in its own query (owned by the AQI card), and
      // saved-place mini weather in another, so nudge both when the user asks
      // for fresh data.
      void queryClient.invalidateQueries({
        queryKey: ["air", activePlace.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["favorite-weather"],
      });
    } finally {
      setRefreshing(false);
    }
  }, [activePlace, refreshing, forecast, queryClient, showToast]);

  const handleShare = useCallback(async () => {
    if (!activePlace) return;
    const url = window.location.href;
    const shareData: ShareData = {
      title: `Weather in ${activePlace.name}`,
      text: `Current weather in ${activePlace.name}`,
      url,
    };
    const nav = navigator as Navigator & {
      share?: (data: ShareData) => Promise<void>;
    };
    const preferNativeShare =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;

    if (preferNativeShare && typeof nav.share === "function") {
      try {
        await nav.share(shareData);
        return;
      } catch (err) {
        // User dismissed the share sheet — do nothing else.
        if (err instanceof DOMException && err.name === "AbortError") return;
        /* otherwise fall back to copying the link */
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast("Link copied — share this weather with anyone", "success");
        return;
      }
    } catch {
      /* insecure context or permission issue — try the legacy path */
    }

    if (copyTextFallback(url)) {
      showToast("Link copied — share this weather with anyone", "success");
    } else {
      showToast(
        "Couldn't copy the link — copy it from the address bar instead.",
        "error",
      );
    }
  }, [activePlace, showToast]);

  /* ---------------- render ---------------- */

  const data = forecast.data;

  return (
    <>
      <SkyScene config={sky} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar
          onSelect={selectPlace}
          onLocate={() => void handleLocate()}
          locating={locating}
          onRefresh={() => void handleRefresh()}
          refreshing={refreshing || forecast.isFetching}
          resolvedTheme={resolvedTheme}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 pb-6 pt-4 sm:px-6 sm:pt-6">
          <AnimatePresence>
            {!online && (
              <motion.div
                key="offline"
                role="status"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={FADE}
                className="glass-strong mb-4 flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-center text-sm font-medium text-ink"
              >
                <WifiOff size={15} className="shrink-0 text-amber-400" />
                <span>
                  You're offline — showing the last loaded weather. It will
                  refresh when you're back online.
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {!activePlace ? (
              <motion.div
                key="boot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <BootSkeleton />
              </motion.div>
            ) : !data && forecast.isError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <ErrorState
                  placeName={activePlace.name}
                  onRetry={() => void handleRefresh()}
                  retrying={refreshing || forecast.isFetching}
                />
              </motion.div>
            ) : !data ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <WeatherSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key={activePlace.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <FavoritesBar place={activePlace} onSelect={selectPlace} />
                <Dashboard
                  place={activePlace}
                  data={data}
                  unit={unit}
                  isFavorite={isFavorite}
                  onToggleFavorite={handleToggleFavorite}
                  onShare={() => void handleShare()}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="relative z-10 flex justify-center px-4 pb-5 pt-1">
          <p className="glass-strong inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-full px-4 py-2 text-center text-[11px] leading-relaxed text-muted sm:text-xs">
            <span>
              Weather &amp; air quality by{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-ink underline decoration-line underline-offset-2 transition hover:text-accent"
              >
                Open-Meteo
              </a>
            </span>
            <UpdatedLabel updatedAt={data ? forecast.dataUpdatedAt : 0} />
            <span className="hidden sm:inline"></span>
          </p>
        </footer>
      </div>

      <Toast />
    </>
  );
}
