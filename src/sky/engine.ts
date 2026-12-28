import type { SkyConfig, Rgb } from "./presets";
import {
  CLOUD_SPRITE_H,
  CLOUD_SPRITE_W,
  createCloudSprite,
  createFogSprite,
  createMoonSprite,
  mulberry32,
} from "./sprites";

interface CloudRuntime {
  /** Activation rank 0..MAX_CLOUDS-1 (lower = appears first). */
  order: number;
  /** Normalized centre position and sprite-top position. */
  xN: number;
  yN: number;
  scale: number;
  depth: number;
  /** Drift speed in px/s at 1440px width. */
  speed: number;
  sprite: number;
  baseAlpha: number;
  alpha: number;
  pushX: number;
  pushY: number;
  pushVX: number;
  pushVY: number;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  thick: number;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  amp: number;
  freq: number;
  phase: number;
  alpha: number;
}

interface Star {
  xN: number;
  yN: number;
  r: number;
  phase: number;
  speed: number;
}

interface Puff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
}

interface FogBand {
  yN: number;
  xN: number;
  speed: number;
  scale: number;
  alpha: number;
}

interface ShootingStar {
  life: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const MAX_CLOUDS = 16;
const MAX_RAIN = 280;
const MAX_SNOW = 150;
const MAX_STARS = 150;
const CLOUD_LIGHT: Rgb = [255, 255, 255];
const CLOUD_DARK: Rgb = [100, 114, 144];

const NUMERIC_KEYS = [
  "sun",
  "moon",
  "stars",
  "cloudCount",
  "cloudAlpha",
  "cloudDark",
  "cloudSpeed",
  "rain",
  "snow",
  "fog",
  "lightning",
] as const;

export interface SkyEngine {
  destroy(): void;
  /** Re-paint immediately when reduced motion is active. */
  refresh(): void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

function cloneConfig(c: SkyConfig): SkyConfig {
  return {
    ...c,
    bgTop: [...c.bgTop] as Rgb,
    bgMid: [...c.bgMid] as Rgb,
    bgBottom: [...c.bgBottom] as Rgb,
  };
}

function lerpRgb(cur: Rgb, target: Rgb, k: number): void {
  cur[0] += (target[0] - cur[0]) * k;
  cur[1] += (target[1] - cur[1]) * k;
  cur[2] += (target[2] - cur[2]) * k;
}

function rgb(c: Rgb, alpha = 1): string {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
}

/**
 * Canvas 2D sky engine: gradient sky, stars, sun/moon, layered drifting clouds
 * that part around the pointer, click-to-puff cloud bursts, weather particles
 * (rain, snow, fog, lightning) and smooth cross-fades between weather presets.
 */
export function createSkyEngine(
  canvas: HTMLCanvasElement,
  getTarget: () => SkyConfig,
): SkyEngine {
  const maybeCtx = canvas.getContext("2d", { alpha: false });
  if (!maybeCtx) return { destroy() {}, refresh() {} };
  const ctx: CanvasRenderingContext2D = maybeCtx;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;
  const quality = lowPower ? 0.65 : 1;

  let reduced = motionQuery.matches;
  let destroyed = false;
  let running = false;
  let raf = 0;
  let lastT = 0;
  let time = 0;
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  let sizeScale = 1;

  /* ---------------- sprites ---------------- */

  const cloudLight = Array.from({ length: 6 }, (_, i) =>
    createCloudSprite(1000 + i * 77, CLOUD_LIGHT),
  );
  const cloudDarkSprites = Array.from({ length: 6 }, (_, i) =>
    createCloudSprite(1000 + i * 77, CLOUD_DARK),
  );
  const moonSprite = createMoonSprite();
  const fogSprite = createFogSprite();

  /* ---------------- cloud instances ---------------- */

  const rngC = mulberry32(1337);
  const clouds: CloudRuntime[] = Array.from({ length: MAX_CLOUDS }, () => {
    const depth = 0.35 + rngC() * 0.65;
    return {
      order: 0,
      xN: rngC(),
      yN: 0.02 + rngC() * 0.5,
      scale: 0.42 + depth * 0.62 + rngC() * 0.1,
      depth,
      speed: (6 + depth * 14) * (0.8 + rngC() * 0.4),
      sprite: Math.floor(rngC() * 6),
      baseAlpha: 0.55 + rngC() * 0.4,
      alpha: 0,
      pushX: 0,
      pushY: 0,
      pushVX: 0,
      pushVY: 0,
    };
  }).sort((a, b) => a.depth - b.depth);

  // Shuffle activation ranks so small cloud counts still cover all depths.
  const activation = clouds.map((_, i) => i);
  for (let i = activation.length - 1; i > 0; i--) {
    const j = Math.floor(rngC() * (i + 1));
    [activation[i], activation[j]] = [activation[j], activation[i]];
  }
  activation.forEach((cloudIdx, rank) => {
    clouds[cloudIdx].order = rank;
  });

  /* ---------------- particles & stars ---------------- */

  const rngD = mulberry32(4242);
  const drops: Drop[] = Array.from({ length: MAX_RAIN }, () => ({
    x: rngD() * 1.1 - 0.05,
    y: rngD(),
    len: 14 + rngD() * 22,
    speed: 900 + rngD() * 700,
    alpha: 0.16 + rngD() * 0.28,
    thick: 0.8 + rngD() * 0.9,
  }));

  const rngF = mulberry32(31415);
  const flakes: Flake[] = Array.from({ length: MAX_SNOW }, () => ({
    x: rngF(),
    y: rngF(),
    r: 1.1 + rngF() * 2.4,
    speed: 28 + rngF() * 70,
    amp: 8 + rngF() * 34,
    freq: 0.5 + rngF() * 1.3,
    phase: rngF() * Math.PI * 2,
    alpha: 0.45 + rngF() * 0.5,
  }));

  const rngT = mulberry32(2718);
  const stars: Star[] = Array.from({ length: MAX_STARS }, () => ({
    xN: rngT(),
    yN: rngT() * 0.72,
    r: 0.5 + rngT() * 1.4,
    phase: rngT() * Math.PI * 2,
    speed: 0.5 + rngT() * 1.8,
  }));

  const fogBands: FogBand[] = [
    { yN: 0.36, xN: 0.05, speed: 14, scale: 1.3, alpha: 0.85 },
    { yN: 0.52, xN: 0.6, speed: 10, scale: 1.05, alpha: 0.7 },
    { yN: 0.66, xN: 0.3, speed: 18, scale: 1.55, alpha: 0.95 },
    { yN: 0.8, xN: 0.8, speed: 12, scale: 1.25, alpha: 0.75 },
  ];

  const puffs: Puff[] = [];

  /* ---------------- mutable state ---------------- */

  const cur = cloneConfig(getTarget());
  const pointer = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0, active: false };
  const fx = {
    strikeAt: -10,
    nextStrike: 2.2,
    shoot: { life: 0, x: 0, y: 0, vx: 0, vy: 0 } as ShootingStar,
    nextShoot: 5,
  };

  const activeRain = () =>
    Math.min(MAX_RAIN, Math.floor(cur.rain * quality * MAX_RAIN));
  const activeSnow = () =>
    Math.min(MAX_SNOW, Math.floor(cur.snow * quality * MAX_SNOW));

  const cloudW = (c: CloudRuntime) => CLOUD_SPRITE_W * c.scale * sizeScale;
  const cloudH = (c: CloudRuntime) => CLOUD_SPRITE_H * c.scale * sizeScale;
  const cloudX = (c: CloudRuntime) =>
    c.xN * width + pointer.sx * 26 * c.depth + c.pushX;
  const cloudY = (c: CloudRuntime) =>
    c.yN * height + pointer.sy * 14 * c.depth + c.pushY;

  /* ---------------- simulation ---------------- */

  function spawnPuff(px: number, py: number): void {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.7;
      const spread = 14 + Math.random() * 44;
      puffs.push({
        x: px + Math.cos(angle) * spread * 0.85,
        y: py + Math.sin(angle) * spread * 0.42,
        r: 24 + Math.random() * 30,
        vx: Math.cos(angle) * (14 + Math.random() * 26),
        vy: Math.sin(angle) * 10 - 8,
        life: 0,
        ttl: 1.5 + Math.random() * 0.9,
      });
    }
    if (puffs.length > 84) puffs.splice(0, puffs.length - 84);
  }

  function step(dt: number): void {
    time += dt;
    const target = getTarget();
    const k = ease(2.0, dt);
    for (const key of NUMERIC_KEYS) {
      cur[key] += (target[key] - cur[key]) * k;
    }
    lerpRgb(cur.bgTop, target.bgTop, k);
    lerpRgb(cur.bgMid, target.bgMid, k);
    lerpRgb(cur.bgBottom, target.bgBottom, k);

    const pk = ease(5, dt);
    pointer.sx += (pointer.nx - pointer.sx) * pk;
    pointer.sy += (pointer.ny - pointer.sy) * pk;

    // Clouds: drift, wrap, and react to the pointer's wind field.
    for (const c of clouds) {
      const want =
        c.order + 0.5 < cur.cloudCount * quality
          ? c.baseAlpha * cur.cloudAlpha
          : 0;
      c.alpha += (want - c.alpha) * ease(1.8, dt);
      if (c.alpha < 0.004) continue;

      const w = cloudW(c);
      const half = w / (2 * width);
      c.xN += (c.speed * cur.cloudSpeed * sizeScale * c.depth * dt) / width;
      if (c.xN - half > 1.01) c.xN = -half - 0.01;

      const cx = cloudX(c);
      const cy = cloudY(c) + cloudH(c) * 0.45;
      const radius = 300 * sizeScale * (0.6 + c.depth * 0.55);
      if (pointer.active) {
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius && dist > 1) {
          const f = (1 - dist / radius) ** 2;
          c.pushVX += (dx / dist) * f * 620 * dt;
          c.pushVY += (dy / dist) * f * 200 * dt;
        }
      }
      // Soft spring back to the cloud's natural spot.
      c.pushVX += -c.pushX * 3.4 * dt;
      c.pushVY += -c.pushY * 3.4 * dt;
      const damp = Math.exp(-2.4 * dt);
      c.pushVX *= damp;
      c.pushVY *= damp;
      c.pushX = clamp(c.pushX + c.pushVX * dt, -170, 170);
      c.pushY = clamp(c.pushY + c.pushVY * dt, -80, 80);
    }

    // Rain
    const nr = activeRain();
    for (let i = 0; i < nr; i++) {
      const d = drops[i];
      d.y += (d.speed * dt) / height;
      d.x -= (d.speed * 0.22 * dt) / width;
      if (d.y > 1.08) {
        d.y = -0.08 - Math.random() * 0.06;
        d.x = Math.random() * 1.15;
      }
      if (d.x < -0.08) d.x += 1.15;
    }

    // Snow
    const ns = activeSnow();
    for (let i = 0; i < ns; i++) {
      const f = flakes[i];
      f.y += (f.speed * dt) / height;
      if (f.y > 1.06) {
        f.y = -0.05;
        f.x = Math.random();
      }
    }

    // Fog bands
    if (cur.fog > 0.01) {
      for (const band of fogBands) {
        band.xN += (band.speed * dt) / width;
        if (band.xN > 1.45) band.xN = -0.45;
      }
    }

    // Interactive puffs
    const drift = cur.cloudSpeed * 18;
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt;
      if (p.life >= p.ttl) {
        puffs.splice(i, 1);
        continue;
      }
      p.x += (p.vx + drift) * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-1.6 * dt);
      p.vy = p.vy * Math.exp(-1.2 * dt) - 6 * dt;
    }

    // Lightning scheduling
    if (cur.lightning > 0.3 && time > fx.nextStrike) {
      fx.strikeAt = time;
      fx.nextStrike = time + 4.5 + Math.random() * 6;
    }

    // Shooting stars on clear nights
    if (fx.shoot.life > 0) {
      fx.shoot.life -= dt;
      fx.shoot.x += fx.shoot.vx * dt;
      fx.shoot.y += fx.shoot.vy * dt;
    } else if (cur.stars > 0.7 && time > fx.nextShoot) {
      fx.shoot = {
        life: 0.85,
        x: (0.12 + Math.random() * 0.5) * width,
        y: (0.05 + Math.random() * 0.25) * height,
        vx: 520 * sizeScale,
        vy: 190 * sizeScale,
      };
      fx.nextShoot = time + 8 + Math.random() * 10;
    }
  }

  function flashLevel(): number {
    if (cur.lightning < 0.05) return 0;
    const d = time - fx.strikeAt;
    if (d < 0 || d > 0.6) return 0;
    let f: number;
    if (d < 0.1) f = d / 0.1;
    else if (d < 0.2) f = 1 - ((d - 0.1) / 0.1) * 0.75;
    else if (d < 0.3) f = 0.25;
    else if (d < 0.58) f = 0.25 * (1 - (d - 0.3) / 0.28);
    else f = 0;
    return f * cur.lightning;
  }

  /* ---------------- painting ---------------- */

  function render(): void {
    const flash = flashLevel();

    // 1. Sky gradient
    const bg = ctx.createLinearGradient(0, 0, width * 0.25, height);
    bg.addColorStop(0, rgb(cur.bgTop));
    bg.addColorStop(0.52, rgb(cur.bgMid));
    bg.addColorStop(1, rgb(cur.bgBottom));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Stars
    if (cur.stars > 0.01) {
      for (const s of stars) {
        const tw = 0.5 + 0.5 * Math.sin(time * s.speed + s.phase);
        const a = cur.stars * (0.3 + 0.7 * tw * tw);
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.xN * width, s.yN * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Shooting star
    if (fx.shoot.life > 0) {
      const p = 1 - fx.shoot.life / 0.85;
      const a = Math.sin(Math.PI * clamp01(p)) * 0.9;
      const tailX = fx.shoot.x - fx.shoot.vx * 0.24;
      const tailY = fx.shoot.y - fx.shoot.vy * 0.24;
      const grad = ctx.createLinearGradient(fx.shoot.x, fx.shoot.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx.shoot.x, fx.shoot.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }

    // 4. Sun
    if (cur.sun > 0.01) {
      const sx = width * 0.8;
      const sy = height * 0.15;
      const pulse = 1 + 0.04 * Math.sin(time * 0.9);
      const glowR = 320 * sizeScale * pulse;
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
      glow.addColorStop(0, `rgba(255, 231, 168, ${(0.6 * cur.sun).toFixed(3)})`);
      glow.addColorStop(0.35, `rgba(255, 208, 130, ${(0.22 * cur.sun).toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 200, 120, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
      ctx.fill();

      const coreR = 46 * sizeScale * pulse;
      const core = ctx.createRadialGradient(
        sx - coreR * 0.2,
        sy - coreR * 0.2,
        0,
        sx,
        sy,
        coreR,
      );
      core.addColorStop(0, `rgba(255, 252, 235, ${clamp01(cur.sun).toFixed(3)})`);
      core.addColorStop(0.6, `rgba(255, 236, 170, ${clamp01(cur.sun).toFixed(3)})`);
      core.addColorStop(1, `rgba(255, 216, 120, ${(0.85 * clamp01(cur.sun)).toFixed(3)})`);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(sx, sy, coreR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Moon
    if (cur.moon > 0.01) {
      const ms = 210 * sizeScale * (1 + 0.03 * Math.sin(time * 0.6));
      ctx.save();
      ctx.globalAlpha = clamp01(cur.moon);
      ctx.drawImage(moonSprite, width * 0.8 - ms / 2, height * 0.15 - ms / 2, ms, ms);
      ctx.restore();
    }

    // 6. Clouds (light and dark sprites cross-faded by "cloudDark")
    const darkBase = clamp01(cur.cloudDark);
    const darkEff = darkBase * (1 - flash * 0.8);
    for (const c of clouds) {
      if (c.alpha < 0.004) continue;
      const w = cloudW(c);
      const h = cloudH(c);
      const x = cloudX(c) - w / 2;
      const y = cloudY(c);
      const lightA = clamp01(c.alpha * (1 - darkEff) * (1 + flash * 0.45));
      const darkA = clamp01(c.alpha * darkEff);
      if (lightA > 0.004) {
        ctx.globalAlpha = lightA;
        ctx.drawImage(cloudLight[c.sprite], x, y, w, h);
      }
      if (darkA > 0.004) {
        ctx.globalAlpha = darkA;
        ctx.drawImage(cloudDarkSprites[c.sprite], x, y, w, h);
      }
    }
    ctx.globalAlpha = 1;

    // 7. Fog bands
    if (cur.fog > 0.01) {
      for (const band of fogBands) {
        const w = width * band.scale;
        const h = w * (360 / 1024) * 1.1;
        const x = band.xN * width - w / 2;
        const y = band.yN * height - h / 2;
        ctx.globalAlpha = clamp01(cur.fog * band.alpha);
        ctx.drawImage(fogSprite, x, y, w, h);
      }
      ctx.globalAlpha = 1;
    }

    // 8. Rain
    const nr = activeRain();
    if (nr > 0) {
      ctx.lineCap = "round";
      for (let i = 0; i < nr; i++) {
        const d = drops[i];
        const x = d.x * width;
        const y = d.y * height;
        const len = d.len * sizeScale * (0.7 + cur.rain * 0.5);
        ctx.strokeStyle = `rgba(196, 222, 255, ${d.alpha.toFixed(3)})`;
        ctx.lineWidth = d.thick;
        ctx.beginPath();
        ctx.moveTo(x, y - len);
        ctx.lineTo(x + len * 0.22, y);
        ctx.stroke();
      }
    }

    // 9. Snow
    const ns = activeSnow();
    if (ns > 0) {
      for (let i = 0; i < ns; i++) {
        const f = flakes[i];
        const x = f.x * width + Math.sin(time * f.freq + f.phase) * f.amp * sizeScale;
        const y = f.y * height;
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, f.r * sizeScale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 10. Interactive puffs
    for (const p of puffs) {
      const prog = clamp01(p.life / p.ttl);
      const alpha = Math.min(1, prog * 6) * (1 - prog) ** 1.6 * 0.5;
      if (alpha < 0.005) continue;
      const r = p.r * (0.7 + prog * 1.7) * sizeScale;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      grad.addColorStop(0, `rgba(255,255,255,${alpha.toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(255,255,255,${(alpha * 0.35).toFixed(3)})`);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 11. Lightning flash
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(214, 224, 255, ${(0.34 * flash).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      const bx = width * 0.32;
      const by = height * 0.08;
      const rad = Math.max(width, height) * 0.55;
      const bolt = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
      bolt.addColorStop(0, `rgba(232, 238, 255, ${(0.5 * flash).toFixed(3)})`);
      bolt.addColorStop(1, "rgba(232, 238, 255, 0)");
      ctx.fillStyle = bolt;
      ctx.fillRect(0, 0, width, height);
    }

    // 12. Bottom vignette for UI legibility
    const vg = ctx.createLinearGradient(0, height * 0.55, 0, height);
    vg.addColorStop(0, "rgba(3, 8, 20, 0)");
    vg.addColorStop(1, "rgba(3, 8, 20, 0.32)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);
  }

  /* ---------------- lifecycle ---------------- */

  function frame(now: number): void {
    if (!running) return;
    if (lastT === 0) lastT = now;
    let dt = (now - lastT) / 1000;
    lastT = now;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    step(dt);
    render();
    raf = requestAnimationFrame(frame);
  }

  function start(): void {
    if (running || reduced || destroyed) return;
    running = true;
    lastT = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }

  function resize(): void {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sizeScale = clamp(width / 1440, 0.55, 1.35);
    if (reduced) drawStill();
  }

  /** Snap to the current target and paint one static frame (reduced motion). */
  function drawStill(): void {
    const target = getTarget();
    Object.assign(cur, cloneConfig(target));
    for (const c of clouds) {
      c.alpha =
        c.order + 0.5 < cur.cloudCount * quality ? c.baseAlpha * cur.cloudAlpha : 0;
      c.pushX = 0;
      c.pushY = 0;
      c.pushVX = 0;
      c.pushVY = 0;
    }
    pointer.sx = 0;
    pointer.sy = 0;
    fx.shoot.life = 0;
    fx.strikeAt = -10;
    puffs.length = 0;
    render();
  }

  function refresh(): void {
    if (reduced) drawStill();
  }

  /* ---------------- events ---------------- */

  function onPointerMove(e: PointerEvent): void {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / width - 0.5) * 2;
    pointer.ny = (e.clientY / height - 0.5) * 2;
    pointer.active = true;
  }

  function onPointerLeave(): void {
    pointer.active = false;
  }

  function onPointerDown(e: PointerEvent): void {
    if (reduced || e.button !== 0) return;
    const el = e.target as HTMLElement | null;
    if (
      el &&
      typeof el.closest === "function" &&
      el.closest("button, a, input, textarea, select, [role='listbox'], [data-card]")
    ) {
      return;
    }
    spawnPuff(e.clientX, e.clientY);
  }

  // Touch and pen pointers never fire "pointerleave", so release the wind
  // field when the finger lifts instead of parting clouds forever.
  function onPointerEnd(e: PointerEvent): void {
    if (e.pointerType !== "mouse") pointer.active = false;
  }

  function onMotionChange(): void {
    reduced = motionQuery.matches;
    if (reduced) {
      stop();
      drawStill();
    } else {
      start();
    }
  }

  function onVisibility(): void {
    if (document.hidden) {
      pointer.active = false;
      stop();
    } else {
      start();
    }
  }

  function destroy(): void {
    destroyed = true;
    stop();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerEnd);
    window.removeEventListener("pointercancel", onPointerEnd);
    window.removeEventListener("blur", onPointerLeave);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    motionQuery.removeEventListener("change", onMotionChange);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerEnd, { passive: true });
  window.addEventListener("pointercancel", onPointerEnd, { passive: true });
  window.addEventListener("blur", onPointerLeave);
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibility);
  motionQuery.addEventListener("change", onMotionChange);

  resize();
  if (reduced) drawStill();
  else start();

  return { destroy, refresh };
}
