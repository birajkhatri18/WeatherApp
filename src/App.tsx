import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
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
import { useForecast } from "./hooks/useWeather";
import type { ForecastResponse } from "./lib/api";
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
}

function Dashboard({
  place,
  data,
  unit,
  isFavorite,
  onToggleFavorite,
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

export default function App() {
  const unit = useAppStore((s) => s.unit);
  const theme = useAppStore((s) => s.theme);
  const setPlace = useAppStore((s) => s.setPlace);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const showToast = useAppStore((s) => s.showToast);

  /** The city currently on screen. Null until the boot resolver finishes. */
  const [activePlace, setActivePlace] = useState<Place | null>(null);
  const [locating, setLocating] = useState(false);

  const activeId = activePlace?.id ?? "";
  const isFavorite = useAppStore((s) =>
    s.favorites.some((f) => f.id === activeId),
  );

  /* ---------------- boot: URL → saved → geolocation → default ---------------- */

  useEffect(() => {
    let cancelled = false;

    async function boot(): Promise<void> {
      const param = readCityParam();

      if (param) {
        try {
          const found = await resolveCityParam(param);
          if (cancelled) return;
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
          if (cancelled) return;
          showToast("Location search is unavailable right now.", "error");
        }
        if (cancelled) return;
      }

      const saved = useAppStore.getState().place;
      if (saved) {
        writeCityToUrl(saved);
        setActivePlace(saved);
        return;
      }

      try {
        const pos = await getBrowserPosition(7000);
        if (cancelled) return;
        const here = await placeFromCoords(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        if (cancelled) return;
        setPlace(here);
        writeCityToUrl(here);
        setActivePlace(here);
        return;
      } catch {
        /* permission denied, unavailable or timed out — fall through */
      }
      if (cancelled) return;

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
      setPlace(place);
      writeCityToUrl(place);
      setActivePlace(place);
    },
    [setPlace],
  );

  const handleLocate = useCallback(async () => {
    if (locating) return;
    setLocating(true);
    try {
      const pos = await getBrowserPosition(9000);
      const here = await placeFromCoords(
        pos.coords.latitude,
        pos.coords.longitude,
      );
      setPlace(here);
      writeCityToUrl(here);
      setActivePlace(here);
      showToast("Showing weather for your current location", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Couldn't find your location.",
        "error",
      );
    } finally {
      setLocating(false);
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
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const forecast = useForecast(activePlace);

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
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 pb-6 pt-4 sm:px-6 sm:pt-6">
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
            ) : forecast.isPending ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <WeatherSkeleton />
              </motion.div>
            ) : forecast.isError || !data ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={FADE}
              >
                <ErrorState
                  placeName={activePlace.name}
                  onRetry={() => void forecast.refetch()}
                  retrying={forecast.isFetching}
                />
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
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="relative z-10 px-4 pb-6 pt-1 text-center text-xs leading-relaxed text-faint">
          <p>
            Weather &amp; air quality data by{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-muted underline decoration-line underline-offset-2 transition hover:text-ink"
            >
              Open-Meteo
            </a>{" "}
            · Free and keyless · Built with React
          </p>
        </footer>
      </div>

      <Toast />
    </>
  );
}
