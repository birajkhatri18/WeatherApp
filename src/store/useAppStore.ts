import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Place } from "../lib/types";
import type { UnitSystem } from "../lib/weather";

export type ToastTone = "info" | "success" | "error";

export interface ToastMessage {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppState {
  unit: UnitSystem;
  theme: "dark" | "light";
  place: Place | null;
  favorites: Place[];
  recents: Place[];
  toast: ToastMessage | null;

  setUnit: (unit: UnitSystem) => void;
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
      theme: "dark",
      place: null,
      favorites: [],
      recents: [],
      toast: null,

      setUnit: (unit) => set({ unit }),

      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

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
        theme: s.theme,
        place: s.place,
        favorites: s.favorites,
        recents: s.recents,
      }),
    },
  ),
);
