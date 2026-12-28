import type { Rgb } from "./presets";

/** Small fast deterministic PRNG (Mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CLOUD_SPRITE_W = 512;
export const CLOUD_SPRITE_H = 320;

/**
 * Pre-render a soft, flat-bottomed cumulus cloud made of overlapping radial
 * gradient puffs. Drawing this sprite is a single drawImage call per cloud.
 */
export function createCloudSprite(seed: number, rgb: Rgb): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CLOUD_SPRITE_W;
  canvas.height = CLOUD_SPRITE_H;
  const g = canvas.getContext("2d")!;
  const rng = mulberry32(seed);
  const [r, gr, b] = rgb;

  const puffs = 9 + Math.floor(rng() * 5);
  for (let i = 0; i < puffs; i++) {
    const t = puffs === 1 ? 0.5 : i / (puffs - 1);
    const env = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
    const cx = 92 + t * (CLOUD_SPRITE_W - 184) + (rng() - 0.5) * 26;
    const radius = 46 + env * 62 + rng() * 16;
    const cy = 196 - env * 58 - rng() * 18;
    const grad = g.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    grad.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 0.62)`);
    grad.addColorStop(0.55, `rgba(${r}, ${gr}, ${b}, 0.4)`);
    grad.addColorStop(1, `rgba(${r}, ${gr}, ${b}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.fill();
  }

  // Lower body puffs give the cloud a fuller belly.
  for (let i = 0; i < 5; i++) {
    const cx = 140 + rng() * (CLOUD_SPRITE_W - 280);
    const cy = 196 + rng() * 18;
    const radius = 70 + rng() * 34;
    const grad = g.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    grad.addColorStop(0, `rgba(${r}, ${gr}, ${b}, 0.32)`);
    grad.addColorStop(1, `rgba(${r}, ${gr}, ${b}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.fill();
  }

  // Dissolve the bottom edge into the sky.
  g.globalCompositeOperation = "destination-out";
  const fade = g.createLinearGradient(0, 214, 0, CLOUD_SPRITE_H);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = fade;
  g.fillRect(0, 214, CLOUD_SPRITE_W, CLOUD_SPRITE_H - 214);

  // Soften the left and right edges.
  g.globalCompositeOperation = "destination-in";
  const side = g.createLinearGradient(0, 0, CLOUD_SPRITE_W, 0);
  side.addColorStop(0, "rgba(0,0,0,0)");
  side.addColorStop(0.16, "rgba(0,0,0,1)");
  side.addColorStop(0.84, "rgba(0,0,0,1)");
  side.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = side;
  g.fillRect(0, 0, CLOUD_SPRITE_W, CLOUD_SPRITE_H);

  g.globalCompositeOperation = "source-over";
  return canvas;
}

export function createMoonSprite(): HTMLCanvasElement {
  const size = 220;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  g.translate(size / 2, size / 2);
  const r = 46;

  const halo = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2);
  halo.addColorStop(0, "rgba(210, 226, 255, 0.38)");
  halo.addColorStop(0.5, "rgba(190, 212, 255, 0.12)");
  halo.addColorStop(1, "rgba(190, 212, 255, 0)");
  g.fillStyle = halo;
  g.beginPath();
  g.arc(0, 0, r * 2, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.clip();
  const body = g.createLinearGradient(-r, -r, r, r);
  body.addColorStop(0, "#ffffff");
  body.addColorStop(1, "#c4d4f2");
  g.fillStyle = body;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.arc(r * 0.42, -r * 0.16, r * 0.86, 0, Math.PI * 2);
  g.fill();
  g.restore();

  return c;
}

export function createFogSprite(): HTMLCanvasElement {
  const w = 1024;
  const h = 360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const rng = mulberry32(99);
  for (let i = 0; i < 7; i++) {
    const cx = 160 + rng() * (w - 320);
    const cy = 120 + rng() * 120;
    const rx = 220 + rng() * 180;
    const ry = 48 + rng() * 40;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    grad.addColorStop(0, "rgba(255,255,255,0.5)");
    grad.addColorStop(0.6, "rgba(255,255,255,0.2)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.save();
    g.translate(cx, cy);
    g.scale(1, ry / rx);
    g.translate(-cx, -cy);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  return c;
}
