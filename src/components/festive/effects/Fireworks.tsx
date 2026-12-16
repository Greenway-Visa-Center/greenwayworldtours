"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#F2C14E", "#B7DF62", "#F2A541", "#FFF4D6", "#7FD3DD", "#F28C6B"];

/**
 * Fireworks on one canvas.
 *  - "sky": fills its parent (the dark hero around the airplane window), a burst every second or two.
 *  - "finale": fixed over the whole screen, rapid bursts for `duration` ms, then `onDone`.
 * Rockets rise, burst into sparks that fall with gravity and drag, and leave short trails.
 */
export default function Fireworks({ mode, duration = 9000, onDone }: { mode: "sky" | "finale"; duration?: number; onDone?: () => void }) {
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    type Rocket = { x: number; y: number; vx: number; vy: number; ty: number; c: string };
    type Spark = { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; max: number; c: string; glitter: boolean };
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const small = () => w < 700;

    const resize = () => {
      const box = mode === "finale" ? { width: window.innerWidth, height: window.innerHeight } : canvas.getBoundingClientRect();
      w = Math.max(1, box.width);
      h = Math.max(1, box.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      const x = w * (0.08 + Math.random() * 0.84);
      rockets.push({ x, y: h + 10, vx: (Math.random() - 0.5) * 1.2, vy: -(h * 0.011 + 5 + Math.random() * 3), ty: h * (0.12 + Math.random() * 0.33), c: COLORS[(Math.random() * COLORS.length) | 0] });
    };

    const burst = (x: number, y: number, c: string) => {
      const n = (small() ? 46 : 74) + ((Math.random() * 20) | 0);
      const speed = (small() ? 2.6 : 3.6) + Math.random() * 1.6;
      const second = Math.random() < 0.35 ? COLORS[(Math.random() * COLORS.length) | 0] : c;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
        const s = speed * (0.55 + Math.random() * 0.5);
        const max = 55 + Math.random() * 35;
        sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, c: i % 3 === 0 ? second : c, glitter: Math.random() < 0.25 });
      }
    };

    let raf = 0;
    let last = performance.now();
    let nextLaunch = 0;
    let visible = true;
    const started = performance.now();

    const frame = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      const finale = mode === "finale";
      const elapsed = t - started;
      const ending = finale && elapsed > duration;

      if (!ending && t >= nextLaunch) {
        launch();
        if (finale && Math.random() < 0.5) launch();
        nextLaunch = t + (finale ? 180 + Math.random() * 380 : 900 + Math.random() * 1500);
      }

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const px = r.x;
        const py = r.y;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.05 * dt;
        ctx.strokeStyle = r.c;
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py + 8);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        if (r.y <= r.ty || r.vy >= -1) {
          burst(r.x, r.y, r.c);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 0.045 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const k = s.life / s.max;
        ctx.globalAlpha = s.glitter ? k * (0.4 + Math.random() * 0.6) : k;
        ctx.strokeStyle = s.c;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.px - s.vx * 1.6, s.py - s.vy * 1.6);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (ending && rockets.length === 0 && sparks.length === 0) {
        done.current?.();
        return;
      }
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
    if (mode === "sky") io.observe(canvas);
    const ro = new ResizeObserver(resize);
    if (mode === "sky") ro.observe(canvas);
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
  }, [mode, duration]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={mode === "finale" ? "pointer-events-none fixed inset-0 z-[48] h-full w-full" : "pointer-events-none absolute inset-0 h-full w-full gw-fade-in"}
    />
  );
}
