import {
  CloudSun,
  Loader2,
  LocateFixed,
  Moon,
  RefreshCw,
  Sun,
} from "lucide-react";
import type { ResolvedTheme } from "../lib/theme";
import type { Place } from "../lib/types";
import { useAppStore } from "../store/useAppStore";
import { SearchBox } from "./SearchBox";
import { SettingsMenu } from "./SettingsPanel";

interface TopBarProps {
  onSelect: (place: Place) => void;
  onLocate: () => void;
  locating: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  resolvedTheme: ResolvedTheme;
}

const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-chip text-muted transition hover:bg-accent/15 hover:text-ink active:scale-95 disabled:opacity-60";

export function TopBar({
  onSelect,
  onLocate,
  locating,
  onRefresh,
  refreshing,
  resolvedTheme,
}: TopBarProps) {
  const unit = useAppStore((s) => s.unit);
  const setUnit = useAppStore((s) => s.setUnit);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="glass-strong mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 rounded-[1.6rem] px-3 py-2.5 sm:rounded-[1.8rem] sm:px-4">
        <div className="order-1 flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-500/30">
            <CloudSun size={19} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Weather
          </span>
        </div>

        <div className="order-3 w-full sm:order-2 sm:mx-auto sm:w-auto sm:max-w-md sm:flex-1">
          <SearchBox onSelect={onSelect} />
        </div>

        <div className="order-2 ml-auto flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh weather"
            title="Refresh weather"
            className={iconButton}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin text-accent" : ""}
            />
          </button>

          <button
            type="button"
            onClick={onLocate}
            disabled={locating}
            aria-label="Use my current location"
            title="Use my current location"
            className={iconButton}
          >
            {locating ? (
              <Loader2 size={18} className="animate-spin text-accent" />
            ) : (
              <LocateFixed size={18} />
            )}
          </button>

          <SettingsMenu buttonClassName={iconButton} />

          <div
            className="hidden items-center rounded-full border border-line bg-chip p-0.5 sm:flex"
            role="group"
            aria-label="Temperature units"
          >
            {(["metric", "imperial"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                aria-pressed={unit === u}
                className={`rounded-full px-2.5 py-1.5 text-xs font-semibold leading-none transition ${
                  unit === u
                    ? "bg-ink text-contrast shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {u === "metric" ? "°C" : "°F"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
            title={
              theme === "auto"
                ? `Auto theme (currently ${resolvedTheme}) — switch to ${resolvedTheme === "dark" ? "light" : "dark"}`
                : `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`
            }
            className={iconButton}
          >
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
