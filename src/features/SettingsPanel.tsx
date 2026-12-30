import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Clock,
  Gauge,
  Settings2,
  SunMoon,
  Thermometer,
  Wind,
  X,
} from "lucide-react";
import type { TimeFormat } from "../lib/format";
import type { ThemeSetting } from "../lib/theme";
import type { PressureUnit, UnitSystem, WindUnit } from "../lib/weather";
import { useAppStore } from "../store/useAppStore";

interface Option<T extends string> {
  value: T;
  label: string;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-xl border border-line bg-chip p-0.5"
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold leading-none transition ${
              active
                ? "bg-ink text-contrast shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function SettingRow({
  icon: Icon,
  label,
  hint,
  children,
}: {
  icon: typeof Thermometer;
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        <Icon size={12} className="shrink-0 text-accent" aria-hidden="true" />
        <span>{label}</span>
      </div>
      {children}
      {hint && (
        <p className="mt-1.5 text-[11px] leading-snug text-faint">{hint}</p>
      )}
    </div>
  );
}

interface PanelPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function SettingsMenu({ buttonClassName }: { buttonClassName: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<PanelPosition | null>(null);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const unit = useAppStore((s) => s.unit);
  const setUnit = useAppStore((s) => s.setUnit);
  const windUnit = useAppStore((s) => s.windUnit);
  const setWindUnit = useAppStore((s) => s.setWindUnit);
  const pressureUnit = useAppStore((s) => s.pressureUnit);
  const setPressureUnit = useAppStore((s) => s.setPressureUnit);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const setTimeFormat = useAppStore((s) => s.setTimeFormat);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  // Position the popover in viewport coordinates and clamp it inside the
  // viewport, so it never gets cropped on narrow phones or near screen edges.
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const trigger = triggerRef.current;
      const container = containerRef.current;
      if (!trigger || !container) return;
      const rect = trigger.getBoundingClientRect();
      const base = container.getBoundingClientRect();
      const gutter = 12;
      const vw = document.documentElement.clientWidth;
      const width = Math.min(19.5 * 16, Math.max(0, vw - gutter * 2));
      // Compute the clamped viewport position first, then convert to the
      // trigger container's local coordinates (the popover is absolutely
      // positioned inside it, so glass backdrop-filters don't shift it).
      const viewportLeft = Math.max(
        gutter,
        Math.min(rect.right - width, vw - width - gutter),
      );
      const viewportTop = rect.bottom + 10;
      const next: PanelPosition = {
        top: viewportTop - base.top,
        left: viewportLeft - base.left,
        width,
        maxHeight: Math.max(
          180,
          window.innerHeight - viewportTop - gutter,
        ),
      };
      setPos((prev) =>
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.width === next.width &&
        prev.maxHeight === next.maxHeight
          ? prev
          : next,
      );
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Settings"
        title="Settings"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        className={`${buttonClassName} ${open ? "bg-accent/15 text-ink" : ""}`}
      >
        <Settings2 size={18} />
      </button>

      <AnimatePresence>
        {open && pos && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-label="Settings"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{
              top: pos.top,
              left: pos.left,
              width: pos.width,
              maxHeight: pos.maxHeight,
            }}
            className="glass-popover absolute z-50 origin-top-right overflow-y-auto rounded-2xl p-4 text-left"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                Settings
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close settings"
                className="grid size-7 place-items-center rounded-full border border-line bg-chip text-muted transition hover:bg-accent/15 hover:text-ink"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-3.5">
              <SettingRow icon={Thermometer} label="Temperature">
                <Segmented<UnitSystem>
                  label="Temperature units"
                  value={unit}
                  onChange={setUnit}
                  options={[
                    { value: "metric", label: "°C" },
                    { value: "imperial", label: "°F" },
                  ]}
                />
              </SettingRow>

              <SettingRow icon={Wind} label="Wind speed">
                <Segmented<WindUnit>
                  label="Wind speed units"
                  value={windUnit}
                  onChange={setWindUnit}
                  options={[
                    { value: "kmh", label: "km/h" },
                    { value: "mph", label: "mph" },
                    { value: "ms", label: "m/s" },
                  ]}
                />
              </SettingRow>

              <SettingRow icon={Gauge} label="Pressure">
                <Segmented<PressureUnit>
                  label="Pressure units"
                  value={pressureUnit}
                  onChange={setPressureUnit}
                  options={[
                    { value: "hpa", label: "hPa" },
                    { value: "inhg", label: "inHg" },
                  ]}
                />
              </SettingRow>

              <SettingRow icon={Clock} label="Clock">
                <Segmented<TimeFormat>
                  label="Clock format"
                  value={timeFormat}
                  onChange={setTimeFormat}
                  options={[
                    { value: "12h", label: "12-hour" },
                    { value: "24h", label: "24-hour" },
                  ]}
                />
              </SettingRow>

              <SettingRow
                icon={SunMoon}
                label="Theme"
                hint={
                  theme === "auto"
                    ? "Light during the day at the selected city and dark after sunset. Uses your system theme until the forecast loads."
                    : undefined
                }
              >
                <Segmented<ThemeSetting>
                  label="Theme"
                  value={theme}
                  onChange={setTheme}
                  options={[
                    { value: "dark", label: "Dark" },
                    { value: "light", label: "Light" },
                    { value: "auto", label: "Auto" },
                  ]}
                />
              </SettingRow>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
