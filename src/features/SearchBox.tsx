import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Loader2, LocateFixed, Search, X } from "lucide-react";
import { useCitySearch } from "../hooks/useWeather";
import { searchPlaces } from "../lib/api";
import { countryFlag } from "../lib/format";
import type { Place } from "../lib/types";
import { useAppStore } from "../store/useAppStore";

interface SearchBoxProps {
  onSelect: (place: Place) => void;
}

const optionId = (i: number) => `city-option-${i}`;
const LISTBOX_ID = "city-listbox";

function placeSubtitle(p: Place): string {
  return [p.admin1, p.country].filter(Boolean).join(", ");
}

export function SearchBox({ onSelect }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [resolving, setResolving] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const recents = useAppStore((s) => s.recents);
  const removeRecent = useAppStore((s) => s.removeRecent);
  const showToast = useAppStore((s) => s.showToast);

  const q = query.trim();
  const searching = q.length >= 2;
  const geo = useCitySearch(q);

  const results = useMemo(() => {
    // `keepPreviousData` keeps the last query's list mounted while the next
    // one loads. Treat that as a loading state instead of showing clickable
    // cities that no longer match what's typed.
    if (
      !searching ||
      geo.debounced.length < 2 ||
      q !== geo.debounced ||
      geo.isPlaceholderData
    ) {
      return [];
    }
    return geo.data ?? [];
  }, [searching, q, geo.debounced, geo.isPlaceholderData, geo.data]);

  const loading =
    searching && (q !== geo.debounced || geo.isFetching || geo.isPending);
  const failed = searching && geo.isError && q === geo.debounced;

  const items: Place[] = searching ? results : q.length === 0 ? recents : [];

  // Reset highlight whenever the query or open state changes.
  useEffect(() => {
    setActive(-1);
  }, [q, open]);

  // Press "/" anywhere outside a text field to jump into the search box.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option scrolled into view.
  useEffect(() => {
    if (active < 0 || !listRef.current) return;
    listRef.current
      .querySelector<HTMLElement>(`[data-option="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (place: Place) => {
    onSelect(place);
    setQuery("");
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
  };

  const resolveAndChoose = async () => {
    if (resolving) return;
    setResolving(true);
    try {
      const found = await searchPlaces(q);
      if (found[0]) choose(found[0]);
      else
        showToast(`No places found for “${q}”. Try a different spelling.`, "error");
    } catch {
      showToast("Location search is unavailable right now.", "error");
    } finally {
      setResolving(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (items.length === 0 ? -1 : Math.min(i + 1, items.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (items.length === 0 ? -1 : Math.max(i - 1, 0)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && items[active]) {
        choose(items[active]);
        return;
      }
      if (searching) {
        // Only use the visible list when it belongs to the current query;
        // otherwise resolve the typed text straight away.
        if (q === geo.debounced && results[0] && !loading) choose(results[0]);
        else void resolveAndChoose();
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      } else {
        inputRef.current?.blur();
      }
    }
  };

  const expanded = open;

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search for a city"
          aria-expanded={expanded}
          aria-controls={LISTBOX_ID}
          aria-autocomplete="list"
          aria-keyshortcuts="/"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          spellCheck={false}
          title="Search for a city (press /)"
          placeholder="Search city…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-2xl border border-line bg-chip pl-10 pr-9 text-sm font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-faint focus:border-accent/60 focus:bg-chip"
        />
        {query.length > 0 ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setActive(-1);
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-faint transition hover:bg-chip hover:text-ink"
          >
            <X size={14} />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-md border border-line bg-chip px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none text-faint sm:inline-flex"
          >
            /
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.985 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="glass-strong absolute inset-x-0 top-[calc(100%+10px)] z-50 origin-top overflow-hidden rounded-3xl p-1.5"
            style={{ boxShadow: "var(--popover-shadow), inset 0 1px 0 var(--glass-highlight)" }}
          >
            <div className="flex items-center justify-between px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              <span className="flex items-center gap-1.5">
                {searching ? (
                  "Places"
                ) : (
                  <>
                    <Clock size={12} /> Recent
                  </>
                )}
              </span>
              {(loading || resolving) && (
                <Loader2 size={13} className="animate-spin text-accent" />
              )}
            </div>

            {q.length === 1 && (
              <p className="px-3 py-2 text-sm text-muted">
                Keep typing to search for a city…
              </p>
            )}

            {q.length === 0 && recents.length === 0 && (
              <p className="px-3 py-2 text-sm text-muted">
                Type a city name and press Enter to check its weather.
              </p>
            )}

            {searching && loading && results.length === 0 && (
              <div className="space-y-1.5 p-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3 px-1.5 py-1.5">
                    <div className="skeleton size-8 rounded-xl" />
                    <div className="flex-1 space-y-1.5">
                      <div className="skeleton h-3.5 w-32" />
                      <div className="skeleton h-3 w-44" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {searching && failed && results.length === 0 && (
              <p className="px-3 py-2 text-sm text-muted">
                Couldn't search right now. Check your connection and try again.
              </p>
            )}

            {searching && !loading && !failed && results.length === 0 && (
              <p className="px-3 py-2 text-sm text-muted">
                No places match “{q}”.
              </p>
            )}

            {items.length > 0 && (
              <ul
                ref={listRef}
                id={LISTBOX_ID}
                role="listbox"
                aria-label="City suggestions"
                className="no-scrollbar max-h-[320px] overflow-y-auto"
              >
                {items.map((p, i) => {
                  const flag = countryFlag(p.countryCode);
                  const isRecent = !searching;
                  return (
                    <li
                      key={p.id}
                      id={optionId(i)}
                      data-option={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(p)}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.5 transition ${
                        i === active ? "bg-chip" : "hover:bg-chip"
                      }`}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-chip text-base leading-none">
                        {flag || <LocateFixed size={14} className="text-accent" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {p.name}
                          {p.isCurrentLocation && (
                            <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-wider text-accent">
                              Your location
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {placeSubtitle(p) || "—"}
                        </span>
                      </span>
                      {isRecent && (
                        <button
                          type="button"
                          aria-label={`Remove ${p.name} from recent searches`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeRecent(p.id);
                          }}
                          className="grid size-7 shrink-0 place-items-center rounded-full text-faint transition hover:bg-chip hover:text-ink"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {searching && results.length > 0 && !loading && active < 0 && (
              <p className="px-3 pb-1.5 pt-1 text-[11px] text-faint">
                Press <span className="font-semibold text-muted">Enter</span> to
                open {results[0].name}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
