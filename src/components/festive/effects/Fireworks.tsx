"use client";

import { useEffect, useRef } from "react";

/**
 * Fireworks on one canvas.
 *  - "sky": fills its parent (the dark hero around the airplane window), a few bursts at a time.
 *  - "finale": fixed over the whole screen, a dense show for `duration` ms that opens with the
 *    year written in sparks and ends with a curtain of golden willows, then calls `onDone`.
 *
 * Like a real show there are several shell types: peony, chrysanthemum (sparks shedding embers),
 * willow (long drooping gold), palm (heavy fronds), rings, crossettes (stars that split again),
 * glitter (crackling), and shaped bursts that draw the year, a heart or a plane before falling.
 * Trails come from fading the previous frame instead of clearing it; each burst flashes the sky
 * and leaves a little smoke. Pauses when hidden or off screen; particle count is capped.
 */

type Mode = "sky" | "finale";
type Shell = "peony" | "chrys" | "willow" | "palm" | "ring" | "crossette" | "glitter" | "shape";
type ShapeName = "year" | "heart" | "plane";

const PALETTE = ["#F2C14E", "#FFE9A8", "#FFFFFF", "#B7DF62", "#7FD3DD", "#F28C6B", "#C9A7FF", "#FF7AA8"];
const GOLD = "#F6C760";
const EMBER = "#FFB54D";

// Particle kinds
const K_SPARK = 0;
const K_EMBER = 1;
const K_GLITTER = 2;
const K_CROSSETTE = 3;
const K_SHAPE = 4;
const K_SMOKE = 5;
const K_SHEDDER = 6; // chrysanthemum / willow / palm stars that shed embers

type P = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  c: string;
  c2: string;
  size: number;
  drag: number;
  grav: number;
  kind: number;
  // shaped bursts: centre and target offset
  ox: number;
  oy: number;
  tx: number;
  ty: number;
};

type Rocket = { x: number; y: number; vx: number; vy: number; ty: number; shell: Shell; c: string; shape?: ShapeName };

export default function Fireworks({ mode, duration = 9000, year, label, onDone }: { mode: Mode; duration?: number; year?: number; /** Text the opening shaped burst draws instead of the year (e.g. "OPEN"). */ label?: string; onDone?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const finale = mode === "finale";
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const parts: P[] = [];
    const rockets: Rocket[] = [];
    const glow = new Map<string, HTMLCanvasElement>();
    const shapes = new Map<ShapeName, [number, number][]>();
    const yearText = label ?? String(year ?? new Date().getFullYear() + 1);
    const small = () => w < 700;
    const cap = () => (finale ? 2600 : small() ? 900 : 1500);

    /* ---------------- sprites */
    const sprite = (c: string) => {
      let s = glow.get(c);
      if (s) return s;
      s = document.createElement("canvas");
      s.width = s.height = 32;
      const g = s.getContext("2d")!;
      const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, "rgba(255,255,255,1)");
      grd.addColorStop(0.18, c);
      grd.addColorStop(0.45, hexA(c, 0.35));
      grd.addColorStop(1, hexA(c, 0));
      g.fillStyle = grd;
      g.fillRect(0, 0, 32, 32);
      glow.set(c, s);
      return s;
    };
    const smokeSprite = (() => {
      const s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d")!;
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grd.addColorStop(0, "rgba(220,225,235,1)");
      grd.addColorStop(1, "rgba(220,225,235,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      return s;
    })();

    /* ---------------- shapes, sampled from small offscreen drawings */
    const sampleShape = (name: ShapeName): [number, number][] => {
      const cached = shapes.get(name);
      if (cached) return cached;
      let pts: [number, number][] = [];
      if (name === "heart") {
        for (let i = 0; i < 72; i++) {
          const t = (i / 72) * Math.PI * 2;
          const x = 16 * Math.sin(t) ** 3;
          const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          pts.push([x / 34, y / 34]);
        }
      } else {
        const W = name === "year" ? 380 : 120;
        const H = name === "year" ? 150 : 120;
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.fillStyle = "#fff";
        if (name === "year") {
          g.font = "800 128px system-ui, -apple-system, Segoe UI, sans-serif";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(yearText, W / 2, H / 2 + 6);
        } else {
          // airliner seen from above, nose up
          g.translate(10, 10);
          g.fill(new Path2D("M50 2C54 2 56 10 56 18V40L98 60V68L56 57L55 80L69 90V97L50 91L31 97V90L45 80L44 57L2 68V60L44 40V18C44 10 46 2 50 2Z"));
        }
        const data = g.getImageData(0, 0, W, H).data;
        const step = 6;
        for (let y = 0; y < H; y += step)
          for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) pts.push([(x - W / 2) / W, (y - H / 2) / W]);
      }
      // keep the count reasonable
      if (pts.length > 320) pts = pts.filter((_, i) => i % Math.ceil(pts.length / 320) === 0);
      shapes.set(name, pts);
      return pts;
    };

    /* ---------------- helpers */
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0];
    const add = (p: Partial<P> & { x: number; y: number }) => {
      if (parts.length >= cap() && p.kind !== K_SHAPE) return;
      parts.push({ px: p.x, py: p.y, vx: 0, vy: 0, life: 60, max: 60, c: "#fff", c2: "", size: 1.6, drag: 0.97, grav: 0.05, kind: K_SPARK, ox: 0, oy: 0, tx: 0, ty: 0, ...p, ...(p.max === undefined ? { max: p.life ?? 60 } : {}) });
    };
    const scale = () => (small() ? 0.68 : 1) * (finale ? 1.15 : 1);

    const flash = (x: number, y: number, c: string, r: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hexA(c, 0.22));
      g.addColorStop(1, hexA(c, 0));
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const smoke = (x: number, y: number, n: number) => {
      for (let i = 0; i < n; i++) add({ x: x + rand(-30, 30), y: y + rand(-30, 30), vx: rand(-0.15, 0.15), vy: rand(-0.12, 0.02), life: rand(150, 220), size: rand(40, 70) * scale(), drag: 0.995, grav: -0.002, kind: K_SMOKE });
    };

    const sphere = (x: number, y: number, o: { n: number; speed: number; c: string; c2?: string; kind?: number; life: [number, number]; drag: number; grav: number; size: number }) => {
      const s = scale();
      const n = Math.round(o.n * (small() ? 0.7 : 1));
      for (let i = 0; i < n; i++) {
        // even spread on a sphere, seen from the side
        const a = rand(0, Math.PI * 2);
        const z = rand(-1, 1);
        const r = Math.sqrt(1 - z * z);
        const sp = o.speed * s * rand(0.9, 1.05);
        const life = rand(o.life[0], o.life[1]);
        add({ x, y, vx: Math.cos(a) * r * sp, vy: Math.sin(a) * r * sp, life, c: o.c2 && Math.random() < 0.3 ? o.c2 : o.c, c2: "", size: o.size * s, drag: o.drag, grav: o.grav, kind: o.kind ?? K_SPARK });
      }
    };

    const burst = (r: Rocket) => {
      const { x, y, c } = r;
      const s = scale();
      flash(x, y, r.shell === "willow" ? GOLD : c, 170 * s);
      smoke(x, y, finale ? 2 : 3);
      switch (r.shell) {
        case "peony":
          sphere(x, y, { n: 110, speed: 4.4, c, c2: pick(PALETTE), life: [50, 75], drag: 0.962, grav: 0.05, size: 2 });
          break;
        case "chrys":
          sphere(x, y, { n: 120, speed: 4.6, c, kind: K_SHEDDER, life: [70, 95], drag: 0.966, grav: 0.045, size: 1.8 });
          break;
        case "willow":
          sphere(x, y, { n: 90, speed: 3.8, c: GOLD, kind: K_SHEDDER, life: [150, 200], drag: 0.952, grav: 0.032, size: 1.7 });
          break;
        case "palm": {
          const fronds = 7 + ((Math.random() * 3) | 0);
          for (let i = 0; i < fronds; i++) {
            const a = -Math.PI / 2 + (i / fronds - 0.5) * Math.PI * 1.7 + rand(-0.1, 0.1);
            const sp = 5.6 * s * rand(0.9, 1.1);
            add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(80, 100), c: GOLD, size: 3.2 * s, drag: 0.976, grav: 0.07, kind: K_SHEDDER });
          }
          sphere(x, y, { n: 24, speed: 2, c, life: [30, 45], drag: 0.95, grav: 0.04, size: 1.6 });
          break;
        }
        case "ring": {
          const n = Math.round(72 * (small() ? 0.75 : 1));
          const tilt = rand(0.25, 0.9);
          const rot = rand(0, Math.PI);
          const sp = 4.2 * s;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            const ex = Math.cos(a);
            const ey = Math.sin(a) * tilt;
            add({ x, y, vx: (ex * Math.cos(rot) - ey * Math.sin(rot)) * sp, vy: (ex * Math.sin(rot) + ey * Math.cos(rot)) * sp, life: rand(55, 70), c, size: 2 * s, drag: 0.962, grav: 0.035 });
          }
          sphere(x, y, { n: 26, speed: 1.6, c: pick(PALETTE), life: [40, 55], drag: 0.95, grav: 0.04, size: 1.8 });
          break;
        }
        case "crossette": {
          const n = 7;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + rand(-0.2, 0.2);
            add({ x, y, vx: Math.cos(a) * 4.2 * s, vy: Math.sin(a) * 4.2 * s, life: rand(36, 44), c, size: 2.6 * s, drag: 0.97, grav: 0.03, kind: K_CROSSETTE });
          }
          break;
        }
        case "glitter":
          sphere(x, y, { n: 95, speed: 4, c: pick(["#FFFFFF", "#FFE9A8", GOLD]), kind: K_GLITTER, life: [70, 100], drag: 0.958, grav: 0.04, size: 1.7 });
          break;
        case "shape": {
          const pts = sampleShape(r.shape ?? "year");
          const width = Math.min(w * (finale ? 0.44 : r.shape === "year" ? 0.34 : 0.2), finale ? 460 : r.shape === "year" ? 380 : 190);
          for (const [px, py] of pts) {
            add({ x, y, ox: x, oy: y, tx: px * width + rand(-1.5, 1.5), ty: py * width + rand(-1.5, 1.5), life: rand(120, 150), c: r.shape === "heart" ? pick(["#FF7AA8", "#F28C6B", "#FFE9A8"]) : r.shape === "plane" ? pick(["#B7DF62", "#FFFFFF", "#7FD3DD"]) : pick([GOLD, "#FFE9A8", "#FFFFFF"]), size: 2.1 * s, drag: 1, grav: 0, kind: K_SHAPE });
          }
          sphere(x, y, { n: 30, speed: 3, c: GOLD, life: [30, 45], drag: 0.95, grav: 0.04, size: 1.6 });
          break;
        }
      }
    };

    /* ---------------- launching */
    const SHELLS: [Shell, number][] = [
      ["peony", 3],
      ["chrys", 2.2],
      ["willow", 1.8],
      ["palm", 1.4],
      ["ring", 1.5],
      ["crossette", 1.1],
      ["glitter", 1.6],
    ];
    const weighted = (): Shell => {
      const total = SHELLS.reduce((t, [, k]) => t + k, 0);
      let r = Math.random() * total;
      for (const [s, k] of SHELLS) if ((r -= k) <= 0) return s;
      return "peony";
    };
    let launches = 0;
    const launch = (shell?: Shell, at?: { x: number; y: number }, shape?: ShapeName) => {
      launches++;
      const sh = shell ?? (!finale && launches % 6 === 0 ? "shape" : weighted());
      const shp: ShapeName | undefined = sh === "shape" ? (shape ?? pick<ShapeName>(["year", "year", "heart", "plane"])) : undefined;
      const x = at?.x ?? w * (sh === "shape" ? rand(0.3, 0.62) : rand(0.08, 0.92));
      const ty = at?.y ?? h * (sh === "shape" ? rand(0.18, 0.26) : sh === "willow" ? rand(0.1, 0.22) : rand(0.12, 0.42));
      // initial speed so the rocket just reaches its height (v² = 2·g·d, with a little drag margin)
      const d = h + 10 - ty;
      rockets.push({ x, y: h + 10, vx: rand(-0.6, 0.6), vy: -Math.sqrt(2 * 0.06 * d) * 1.06, ty, shell: sh, c: pick(PALETTE), shape: shp });
    };

    /* ---------------- loop */
    let raf = 0;
    let last = performance.now();
    let nextLaunch = 0;
    let visible = true;
    const started = performance.now();
    let openedWithYear = false;
    let curtain = false;

    const frame = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      const elapsed = t - started;
      const ending = finale && elapsed > duration;

      if (finale && !openedWithYear && elapsed > 250) {
        openedWithYear = true;
        launch("shape", { x: w / 2, y: h * 0.27 }, "year");
        // keep the sky clear for a moment so the year can be read
        nextLaunch = t + 2100;
      }
      if (finale && !curtain && elapsed > duration - 2600) {
        curtain = true;
        const n = small() ? 4 : 7;
        for (let i = 0; i < n; i++) launch("willow", { x: (w * (i + 0.5)) / n, y: h * rand(0.12, 0.2) });
      }
      if (!ending && !(finale && curtain) && t >= nextLaunch) {
        launch();
        if (Math.random() < (finale ? 0.6 : 0.28)) launch();
        nextLaunch = t + (finale ? rand(160, 360) : rand(1000, 2000));
      }

      // Fade the previous frame (this is what draws the trails).
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(1 - 0.2, dt)})`;
      ctx.fillRect(0, 0, w, h);

      // rockets
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt + Math.sin(t / 60 + i) * 0.25;
        r.y += r.vy * dt;
        r.vy += 0.06 * dt;
        ctx.globalAlpha = 1;
        ctx.drawImage(sprite("#FFD58A"), r.x - 5, r.y - 5, 10, 10);
        if (Math.random() < 0.8) add({ x: r.x + rand(-1, 1), y: r.y + 4, vx: rand(-0.3, 0.3), vy: rand(0.3, 1), life: rand(14, 24), c: EMBER, size: 1.1, drag: 0.94, grav: 0.02, kind: K_EMBER });
        if (r.y <= r.ty || r.vy >= -0.6) {
          burst(r);
          rockets.splice(i, 1);
        }
      }

      // particles
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) {
          if (p.kind === K_CROSSETTE) {
            // split into a cross of four
            const base = Math.atan2(p.vy, p.vx) + Math.PI / 4;
            for (let k = 0; k < 4; k++) {
              const a = base + (k * Math.PI) / 2;
              add({ x: p.x, y: p.y, vx: Math.cos(a) * 2.6 * scale(), vy: Math.sin(a) * 2.6 * scale(), life: rand(30, 42), c: p.c, size: 1.8 * scale(), drag: 0.955, grav: 0.04 });
            }
            flash(p.x, p.y, p.c, 40);
          } else if (p.kind === K_GLITTER && Math.random() < 0.5) {
            // crackle
            for (let k = 0; k < 3; k++) add({ x: p.x, y: p.y, vx: rand(-1.8, 1.8), vy: rand(-1.8, 1.8), life: rand(5, 9), c: "#FFFFFF", size: 1.2, drag: 0.85, grav: 0, kind: K_EMBER });
          }
          parts.splice(i, 1);
          continue;
        }
        const age = p.max - p.life;
        const k = p.life / p.max;
        p.px = p.x;
        p.py = p.y;

        if (p.kind === K_SHAPE) {
          // fly out to the shape, hold it, then sag and fade
          const e = 1 - Math.pow(1 - Math.min(1, age / 34), 3);
          const sag = Math.max(0, age - 60);
          p.x = p.ox + p.tx * e;
          p.y = p.oy + p.ty * e + sag * sag * 0.006;
        } else {
          const drag = Math.pow(p.drag, dt);
          p.vx *= drag;
          p.vy = p.vy * drag + p.grav * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }

        if (p.kind === K_SMOKE) {
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = 0.022 * Math.min(1, k * 2) * Math.min(1, age / 20);
          const sz = p.size * (1.4 - k * 0.5);
          ctx.drawImage(smokeSprite, p.x - sz / 2, p.y - sz / 2, sz, sz);
          ctx.globalCompositeOperation = "lighter";
          continue;
        }

        if (p.kind === K_SHEDDER && Math.random() < 0.35) {
          add({ x: p.x, y: p.y, vx: p.vx * 0.2 + rand(-0.2, 0.2), vy: p.vy * 0.2 + rand(0, 0.3), life: rand(16, 30), c: p.c === GOLD ? EMBER : "#FFE3A3", size: 1, drag: 0.95, grav: 0.03, kind: K_EMBER });
        }

        let a = Math.min(1, k * 1.6);
        if (p.kind === K_GLITTER && k < 0.7) a *= Math.random() < 0.45 ? 1 : 0.12;
        if (p.kind === K_SHAPE) a *= age > 34 ? 0.75 + 0.25 * Math.sin(age * 0.6 + p.tx) : 1;
        // willows deepen from gold to amber as they fall
        const color = p.c === GOLD && k < 0.45 ? EMBER : p.c;
        ctx.globalAlpha = a;
        const sz = p.size * (p.kind === K_EMBER ? 2.4 : 3.4) * (0.6 + 0.4 * k);
        ctx.drawImage(sprite(color), p.x - sz / 2, p.y - sz / 2, sz, sz);
        const sp = Math.abs(p.x - p.px) + Math.abs(p.y - p.py);
        if (sp > 2.2 && p.kind !== K_SHAPE) {
          ctx.strokeStyle = color;
          ctx.lineWidth = p.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (ending && rockets.length === 0 && parts.every((p) => p.kind === K_SMOKE)) {
        done.current?.();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const box = finale ? { width: window.innerWidth, height: window.innerHeight } : canvas.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    if (!finale) io.observe(canvas);
    const ro = new ResizeObserver(resize);
    if (!finale) ro.observe(canvas);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", run);
    resize();
    run();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", run);
    };
  }, [mode, duration, year, label]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={mode === "finale" ? "pointer-events-none fixed inset-0 z-[48] h-full w-full" : "pointer-events-none absolute inset-0 h-full w-full gw-fade-in"}
    />
  );
}

/** "#rrggbb" + alpha → rgba() */
function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
