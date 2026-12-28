import { useRef, type PointerEvent, type ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  /** Pointer spotlight + hover polish. Defaults to true. */
  interactive?: boolean;
  /** Subtle 3D tilt on fine pointers. Defaults to true. */
  tilt?: boolean;
}

function finePointer(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Frosted glass surface with a pointer-following spotlight and optional tilt.
 * Marked with `data-card` so the sky engine ignores clicks on it.
 */
export function GlassCard({
  children,
  className = "",
  interactive = true,
  tilt = true,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !interactive) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    if (tilt && finePointer() && !prefersReducedMotion()) {
      el.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 5).toFixed(2)}deg`);
    }
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const classes = [
    "glass",
    interactive ? "glass-interactive" : "",
    interactive && tilt ? "glass-tilt" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      data-card=""
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={classes}
    >
      {children}
    </div>
  );
}
