"use client";

import { useEffect, useRef } from "react";

/**
 * Falling snowflakes on one canvas.
 *  - "window": fills its parent (the hero's view layer, which is clipped to the airplane window),
 *    with a few large out-of-focus flakes close to the glass.
 *  - "page": fixed over the whole screen, sparse. Flakes drift away from the mouse.
 * Each flake is a six-armed ice crystal, drawn once into a small sprite and then stamped, turning
 * slowly and tilting as it falls. A faint dark outline keeps them visible on the light pages.
 * Pauses when the tab is hidden or the canvas is off screen. Pixel ratio capped for speed.
 */

const SPRITE = 72; // sprite size in px; flakes are drawn at most ~24px, so this stays sharp on 1.5x screens
const DESIGNS = 6;

type Flake = { x: number; y: number; s: number; vy: number; sway: number; phase: number; a: number; rot: number; vr: number; tilt: number; vt: number; img: number; bokeh: boolean };

/** One crystal design: branches along each arm (position along the arm, length, angle). */
function design(i: number) {
  const rnd = mulberry(i * 7919 + 17);
  const count = 2 + Math.floor(rnd() * 3);
  const branches = Array.from({ length: count }, (_, k) => ({
    at: 0.3 + (k / count) * 0.55 + rnd() * 0.06,
    len: 0.18 + rnd() * 0.22,
    ang: (Math.PI / 180) * (45 + rnd() * 20),
  })).map((b) => ({ ...b, len: b.len * (1.15 - b.at * 0.7) }));
  return { branches, hub: rnd() < 0.5 ? "hex" : "dot", tip: rnd() < 0.55, plate: i % 3 === 2, width: 0.055 + rnd() * 0.03 };
}

function makeSprite(i: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const d = design(i);
  const R = SPRITE * 0.4;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.lineCap = "round";
  g.lineJoin = "round";

  const arms = (lw: number) => {
    g.lineWidth = lw;
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -R);
      for (const b of d.branches) {
        const y = -R * b.at;
        const l = R * b.len;
        g.moveTo(0, y);
        g.lineTo(-Math.sin(b.ang) * l, y - Math.cos(b.ang) * l);
        g.moveTo(0, y);
        g.lineTo(Math.sin(b.ang) * l, y - Math.cos(b.ang) * l);
      }
      g.stroke();
      if (d.plate) {
        // a small leaf-shaped plate halfway along the arm
        g.beginPath();
        g.moveTo(0, -R * 0.18);
        g.lineTo(R * 0.09, -R * 0.32);
        g.lineTo(0, -R * 0.48);
        g.lineTo(-R * 0.09, -R * 0.32);
        g.closePath();
        g.fill();
      }
      if (d.tip) {
        g.beginPath();
        g.arc(0, -R, lw * 0.9, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    g.beginPath();
    if (d.hub === "hex") {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        g[k ? "lineTo" : "moveTo"](Math.cos(a) * R * 0.16, Math.sin(a) * R * 0.16);
      }
      g.closePath();
    } else g.arc(0, 0, R * 0.1, 0, Math.PI * 2);
    g.fill();
  };

  const lw = R * d.width;
  // 1) faint dark outline so the white crystal reads on ivory pages
  g.strokeStyle = g.fillStyle = "rgba(23,53,45,.34)";
  arms(lw + 3);
  // 2) icy glow
  g.shadowColor = "rgba(210,236,255,.9)";
  g.shadowBlur = 5;
  g.strokeStyle = g.fillStyle = "#F4FBFF";
  arms(lw);
  // 3) bright core along the arms
  g.shadowBlur = 0;
  g.strokeStyle = g.fillStyle = "#FFFFFF";
  arms(lw * 0.45);
  return c;
}

function makeBokeh(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.55, "rgba(255,255,255,.45)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Snowfall({ mode, density = 1 }: { mode: "window" | "page"; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const sprites = Array.from({ length: DESIGNS }, (_, i) => makeSprite(i));
    const bokehSprite = makeBokeh();
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const mouse = { x: -1e4, y: -1e4 };
    const win = mode === "window";

    const make = (top: boolean): Flake => {
      const bokeh = win && Math.random() < 0.05;
      // Size: mostly small, a few big ones (closer to the viewer).
      const depth = Math.random() ** 1.8;
      const s = bokeh ? 14 + Math.random() * 18 : (win ? 7 : 10) + depth * (win ? 15 : 18);
      return {
        x: Math.random() * w,
        y: top ? -s - Math.random() * 40 : Math.random() * h,
        s,
        vy: (bokeh ? 0.9 : 0.3 + s * 0.045) * (win ? 1.15 : 0.85),
        sway: 0.25 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        a: bokeh ? 0.16 + Math.random() * 0.1 : 0.7 + depth * 0.3,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
        tilt: Math.random() * Math.PI * 2,
        vt: 0.008 + Math.random() * 0.018,
        img: (Math.random() * DESIGNS) | 0,
        bokeh,
      };
    };

    const resize = () => {
      const box = mode === "page" ? { width: window.innerWidth, height: window.innerHeight } : canvas.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Flakes per 100 000 px², fewer on small screens.
      const per = (win ? 5.5 : 2) * density * (w < 700 ? 0.75 : 1);
      const n = Math.min(win ? 160 : 90, Math.round(((w * h) / 100_000) * per));
      flakes = Array.from({ length: n }, () => make(false));
    };

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const frame = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of flakes) {
        f.phase += 0.012 * dt;
        f.rot += f.vr * dt;
        f.tilt += f.vt * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.sway * 0.6 * dt + 0.12 * dt;
        if (mode === "page") {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 110 * 110) {
            const d = Math.sqrt(d2) || 1;
            const push = ((110 - d) / 110) * 2.2 * dt;
            f.x += (dx / d) * push;
            f.y += (dy / d) * push * 0.5;
            f.vr += (dx > 0 ? 0.002 : -0.002) * dt;
          }
          f.vr *= 0.995;
        }
        if (f.y - f.s > h) Object.assign(f, make(true));
        if (f.x > w + f.s) f.x = -f.s;
        if (f.x < -f.s) f.x = w + f.s;

        // Rotate in the plane, and squash one axis to look like the crystal is tumbling.
        const sq = f.bokeh ? 1 : 0.55 + 0.45 * Math.abs(Math.cos(f.tilt));
        const cos = Math.cos(f.rot);
        const sin = Math.sin(f.rot);
        const k = dpr * (f.s / SPRITE);
        ctx.setTransform(cos * k * sq, sin * k * sq, -sin * k, cos * k, f.x * dpr, f.y * dpr);
        ctx.globalAlpha = f.a;
        ctx.drawImage(f.bokeh ? bokehSprite : sprites[f.img], -SPRITE / 2, -SPRITE / 2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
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
    if (win) io.observe(canvas);
    const ro = new ResizeObserver(resize);
    if (win) ro.observe(canvas);
    const onResize = () => resize();
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    if (mode === "page") {
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    document.addEventListener("visibilitychange", run);
    resize();
    run();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", run);
    };
  }, [mode, density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={mode === "page" ? "pointer-events-none fixed inset-0 z-[41] h-full w-full gw-fade-in" : "pointer-events-none absolute inset-0 h-full w-full gw-fade-in"}
    />
  );
}
