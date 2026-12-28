import { useEffect, useRef } from "react";
import { createSkyEngine, type SkyEngine } from "./engine";
import type { SkyConfig } from "./presets";

export function SkyScene({ config }: { config: SkyConfig }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef(config);
  configRef.current = config;
  const engineRef = useRef<SkyEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createSkyEngine(canvas, () => configRef.current);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Only matters for reduced-motion, where the engine paints on demand.
  useEffect(() => {
    engineRef.current?.refresh();
  }, [config]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
