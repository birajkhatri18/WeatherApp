import { useEffect, useState } from "react";
import type { ForecastResponse } from "../lib/api";
import { resolveTheme, systemPrefersLight, type ResolvedTheme } from "../lib/theme";
import { useAppStore } from "../store/useAppStore";
import { useNow } from "./useNow";

/**
 * Resolve the theme setting for rendering. In `auto` mode the local daylight
 * check runs once a minute so the theme flips at sunrise/sunset without
 * waiting for the next forecast refresh.
 */
export function useResolvedTheme(data?: ForecastResponse | null): ResolvedTheme {
  const theme = useAppStore((s) => s.theme);
  const now = useNow(theme === "auto" ? 60_000 : null);
  const [systemLight, setSystemLight] = useState(systemPrefersLight);

  useEffect(() => {
    if (theme !== "auto" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => setSystemLight(media.matches);
    onChange();
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, [theme]);

  return resolveTheme(theme, data, now, systemLight);
}
