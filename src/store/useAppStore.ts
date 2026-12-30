import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimeFormat } from "../lib/format";
import type { ThemeSetting } from "../lib/theme";
import type { Place } from "../lib/types";
import type {
  PressureUnit,
  UnitSystem,
  WindUnit,
} from "../lib/weather";

export type ToastTone = "info" | "success" | "error";

export interface ToastMessage {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppState {
  unit: UnitSystem;
  windUnit: WindUnit;
  pressureUnit: PressureUnit;
  timeFormat: TimeFormat;
  theme: ThemeSetting;
  place: Place | null;
  favorites: Place[];
  recents: Place[];
  toast: ToastMessage | null;

  setUnit: (unit: UnitSystem) => void;
  setWindUnit: (windUnit: WindUnit) => void;
  setPressureUnit: (pressureUnit: PressureUnit) => void;
  setTimeFormat: (timeFormat: TimeFormat) => void;
  setTheme: (theme: ThemeSetting) => void;
  toggleTheme: () => void;
  setPlace: (place: Place) => void;
  /** Returns true when the place was added, false when it was removed. */
  toggleFavorite: (place: Place) => boolean;
  removeFavorite: (id: string) => void;
  removeRecent: (id: string) => void;
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id?: number) => void;
}

let toastSeq = 0;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      unit: "metric",
      windUnit: "kmh",
      pressureUnit: "hpa",
      timeFormat: "12h",
      theme: "dark",
      place: null,
      favorites: [],
      recents: [],
      toast: null,

      setUnit: (unit) => set({ unit }),
      setWindUnit: (windUnit) => set({ windUnit }),
      setPressureUnit: (pressureUnit) => set({ pressureUnit }),
      setTimeFormat: (timeFormat) => set({ timeFormat }),
      setTheme: (theme) => set({ theme }),

      toggleTheme: () =>
        set((s) => ({
          theme: s.theme === "dark" ? "light" : s.theme === "light" ? "dark" : "dark",
        })),

      setPlace: (place) =>
        set((s) => ({
          place,
          recents: [
            place,
            ...s.recents.filter((r) => r.id !== place.id),
          ].slice(0, 6),
        })),

      toggleFavorite: (place) => {
        const exists = get().favorites.some((f) => f.id === place.id);
        if (exists) {
          set((s) => ({
            favorites: s.favorites.filter((f) => f.id !== place.id),
          }));
          return false;
        }
        const clean: Place = { ...place, isCurrentLocation: undefined };
        set((s) => ({ favorites: [...s.favorites, clean] }));
        return true;
      },

      removeFavorite: (id) =>
        set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),

      removeRecent: (id) =>
        set((s) => ({ recents: s.recents.filter((r) => r.id !== id) })),

      showToast: (message, tone = "info") => {
        toastSeq += 1;
        set({ toast: { id: toastSeq, message, tone } });
      },

      dismissToast: (id) =>
        set((s) =>
          id === undefined || s.toast?.id === id ? { toast: null } : s,
        ),
    }),
    {
      name: "weatherapp:v2",
      partialize: (s) => ({
        unit: s.unit,
        windUnit: s.windUnit,
        pressureUnit: s.pressureUnit,
        timeFormat: s.timeFormat,
        theme: s.theme,
        place: s.place,
        favorites: s.favorites,
        recents: s.recents,
      }),
      // Older saves only had `unit` and `theme`; fill new settings with
      // sensible defaults (imperial saves default to mph / inHg).
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AppState>;
        const unit = saved.unit ?? current.unit;
        const imperial = unit === "imperial";
        return {
          ...current,
          ...saved,
          unit,
          windUnit: saved.windUnit ?? (imperial ? "mph" : "kmh"),
          pressureUnit: saved.pressureUnit ?? (imperial ? "inhg" : "hpa"),
          timeFormat: saved.timeFormat ?? current.timeFormat,
          theme: saved.theme ?? current.theme,
        };
      },
    },
  ),
);
