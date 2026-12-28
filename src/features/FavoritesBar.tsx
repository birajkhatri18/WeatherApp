import { AnimatePresence, motion } from "motion/react";
import { Star, X } from "lucide-react";
import { countryFlag } from "../lib/format";
import type { Place } from "../lib/types";
import { useAppStore } from "../store/useAppStore";

interface FavoritesBarProps {
  place: Place | null;
  onSelect: (place: Place) => void;
}

export function FavoritesBar({ place, onSelect }: FavoritesBarProps) {
  const favorites = useAppStore((s) => s.favorites);
  const removeFavorite = useAppStore((s) => s.removeFavorite);
  const showToast = useAppStore((s) => s.showToast);

  if (favorites.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass-strong no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto rounded-[1.4rem] px-3 py-2 sm:mb-5 sm:flex-wrap sm:overflow-visible"
      role="group"
      aria-label="Saved places"
    >
      <span className="mr-1 flex shrink-0 items-center gap-1.5 pl-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
        <Star size={12} /> Saved
      </span>
      <AnimatePresence initial={false}>
        {favorites.map((f) => {
          const active = place?.id === f.id;
          const flag = countryFlag(f.countryCode);
          return (
            <motion.div
              key={f.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`flex shrink-0 items-center rounded-full border transition ${
                active
                  ? "border-accent/50 bg-accent/15"
                  : "border-line bg-chip hover:bg-accent/10"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect({ ...f, isCurrentLocation: false })}
                aria-current={active ? "true" : undefined}
                className="flex items-center gap-1.5 rounded-l-full py-1.5 pl-3 pr-1.5 text-sm font-medium text-ink"
              >
                {flag && <span className="text-sm leading-none">{flag}</span>}
                <span>{f.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  removeFavorite(f.id);
                  showToast(`Removed ${f.name} from saved places`, "info");
                }}
                aria-label={`Remove ${f.name} from saved places`}
                className="mr-1.5 grid size-6 shrink-0 place-items-center rounded-full text-faint transition hover:bg-chip hover:text-ink"
              >
                <X size={13} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
