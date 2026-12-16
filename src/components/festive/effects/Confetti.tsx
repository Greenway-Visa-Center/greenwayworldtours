"use client";

import { useEffect, useRef } from "react";

/**
 * New Year confetti on a canvas fixed over the page. Two layers, mounted separately:
 *  - "ambient": pieces and curly streamers drift down, flipping in 3D and swaying; they move away
 *    from the mouse. Sparse, like the snow at Christmas. Sits under menus and dialogs.
 *  - "pops": bursts from any `gw-confetti` window event ({ detail: { x, y } } in viewport px); the
 *    site fires one when a "Plan your trip" button is clicked. Sits above everything, including the
 *    page-transition screen that the click opens. A burst fans upward unless the event aims it:
 *    { angle (radians, 0 = right, -π/2 = up), spread (± radians), count, power (1 = normal) }.
 * Pauses when the tab is hidden; idles (no frames) when there is nothing to draw.
 */

const COLORS = ["#F2C14E", "#FFE9A8", "#E9EDF0", "#C8CED3", "#B7DF62", "#7FD3DD", "#F28C6B", "#FFFFFF"];

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  vf: number;
  w: number;
  h: number;
  c: string;
  streamer: boolean;
  sway: number;
  phase: number;
  /** pops only: frames left; ambient pieces live until they fall off screen */
  life: number;
  pop: boolean;
};

export default function Confetti({ mode, density = 1 }: { mode: "ambient" | "pops"; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let pieces: Piece[] = [];
    const mouse = { x: -1e4, y: -1e4 };
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const ambient = mode === "ambient";

    const make = (top: boolean): Piece => {
      const streamer = Math.random() < 0.16;
      return {
        x: rand(0, w),
        y: top ? rand(-60, -20) : rand(0, h),
        vx: 0,
        vy: rand(0.7, 1.4),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.03, 0.03),
        flip: rand(0, Math.PI * 2),
        vf: rand(0.05, 0.12),
        w: streamer ? rand(3, 4) : rand(6, 10),
        h: streamer ? rand(26, 40) : rand(4, 7),
        c: COLORS[(Math.random() * COLORS.length) | 0],
        streamer,
        sway: rand(0.4, 1.1),
        phase: rand(0, Math.PI * 2),
        life: Infinity,
        pop: false,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const keep = pieces.filter((p) => p.pop);
      const n = ambient ? Math.min(110, Math.round(((w * h) / 100_000) * 2.4 * density * (w < 700 ? 0.7 : 1))) : 0;
      pieces = [...keep, ...Array.from({ length: n }, () => make(false))];
    };

    const pop = ({ x, y, angle = -Math.PI / 2, spread = 1.15, count, power = 1 }: Burst) => {
      const n = Math.round((count ?? 90) * (w < 700 ? 0.65 : 1));
      for (let i = 0; i < n; i++) {
        const a = angle + rand(-spread, spread);
        const s = rand(6, 13) * power * rand(0.75, 1.15);
        const p = make(false);
        // a cannon's mouth is a little wider than a point
        Object.assign(p, { x: x + rand(-6, 6), y: y + rand(-10, 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(110, 170) * (power > 1 ? 1.15 : 1), pop: true, streamer: Math.random() < 0.14 });
        pieces.push(p);
      }
      wake();
    };

    let raf = 0;
    let last = performance.now();
    let running = false;
    const frame = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.phase += 0.02 * dt;
        p.rot += p.vr * dt;
        p.flip += p.vf * dt;
        if (p.pop) {
          p.vx *= Math.pow(0.95, dt);
          p.vy = p.vy * Math.pow(0.95, dt) + 0.22 * dt;
          p.vy = Math.min(p.vy, 2.6);
          p.life -= dt;
        } else {
          p.vx = Math.sin(p.phase) * p.sway;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 100 * 100) {
          const d = Math.sqrt(d2) || 1;
          const push = ((100 - d) / 100) * 2 * dt;
          p.x += (dx / d) * push;
          p.y += (dy / d) * push * 0.5;
        }
        if (p.pop ? p.life <= 0 || p.y > h + 40 : p.y > h + 40) {
          if (p.pop) pieces.splice(i, 1);
          else Object.assign(p, make(true));
          continue;
        }
        if (p.x > w + 30) p.x = -30;
        if (p.x < -30) p.x = w + 30;

        const flip = Math.cos(p.flip);
        const cos = Math.cos(p.rot);
        const sin = Math.sin(p.rot);
        ctx.setTransform(cos * dpr, sin * dpr, -sin * flip * dpr, cos * flip * dpr, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.pop ? Math.min(1, p.life / 30) : 0.9;
        // the back of the paper is a little darker
        ctx.fillStyle = flip < 0 ? shade(p.c) : p.c;
        if (p.streamer) {
          // a curly ribbon
          ctx.beginPath();
          const seg = p.h / 4;
          ctx.moveTo(0, -p.h / 2);
          for (let k = 1; k <= 4; k++) ctx.quadraticCurveTo((k % 2 ? 1 : -1) * p.w * 2.2, -p.h / 2 + seg * (k - 0.5), 0, -p.h / 2 + seg * k);
          ctx.lineWidth = p.w;
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineCap = "round";
          ctx.stroke();
        } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.globalAlpha = 1;
      if (pieces.length === 0) {
        running = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    function wake() {
      if (running || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
      } else wake();
    };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onPop = (e: Event) => {
      const d = (e as CustomEvent<Burst>).detail;
      if (d) pop(d);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    if (!ambient) window.addEventListener("gw-confetti", onPop);
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    wake();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("gw-confetti", onPop);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mode, density]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 h-full w-full ${mode === "ambient" ? "z-[41]" : "z-[10004]"}`} />;
}

type Burst = { x: number; y: number; angle?: number; spread?: number; count?: number; power?: number };

function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.72);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
