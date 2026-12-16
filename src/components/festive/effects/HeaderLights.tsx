"use client";

import { useEffect, useId, useRef, useState } from "react";

const PALETTES = {
  christmas: ["#E8453C", "#F2C14E", "#8FD14F", "#5EC8E0", "#FF9ECF", "#FFF1C7"],
  gold: ["#F2C14E", "#FFF1C7", "#F2A541", "#FFE08A"],
};

/**
 * Decorates the pill-shaped menu bar. One SVG laid exactly over the nav, so everything follows its
 * outline, rounded ends included:
 *  - Christmas: soft drifts of snow sitting on the top edge, tapering off round the ends;
 *  - a string of fairy lights pinned along the bottom edge in gentle swags. The wire uses the
 *    nav's text colour (light over the dark hero, dark once the bar turns light on scroll).
 * Bulbs twinkle (CSS) and swing a little with scroll speed. Mount inside the relative <nav>.
 */
export default function HeaderLights({ palette, motion, snow }: { palette: keyof typeof PALETTES; motion: boolean; snow: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Swing with scroll speed (a damped spring), only while moving.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !motion) return;
    let lastY = window.scrollY;
    let angle = 0;
    let vel = 0;
    let raf = 0;
    const step = () => {
      vel += -angle * 0.08;
      vel *= 0.86;
      angle += vel;
      svg.style.setProperty("--sway", `${angle.toFixed(2)}deg`);
      if (Math.abs(angle) > 0.05 || Math.abs(vel) > 0.05) raf = requestAnimationFrame(step);
      else {
        svg.style.setProperty("--sway", "0deg");
        raf = 0;
      }
    };
    const onScroll = () => {
      const y = window.scrollY;
      vel += Math.max(-6, Math.min(6, (y - lastY) * 0.08));
      lastY = y;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [motion, box.w]);

  const { w: W, h: H } = box;
  const ready = W > 80 && H > 20;
  const colors = PALETTES[palette];

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {ready && (
        <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 overflow-visible" style={{ ["--sway" as string]: "0deg" }}>
          <defs>
            <linearGradient id={`${uid}snow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#DCEAF0" />
            </linearGradient>
            {colors.map((c, i) => (
              <radialGradient key={c} id={`${uid}b${i}`} cx="0.38" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
                <stop offset="0.28" stopColor={c} />
                <stop offset="1" stopColor={shade(c)} />
              </radialGradient>
            ))}
          </defs>
          {snow && <Snow W={W} H={H} fill={`url(#${uid}snow)`} />}
          <Lights W={W} H={H} colors={colors} grad={(i) => `url(#${uid}b${i})`} />
        </svg>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- geometry of the pill */

/** y of the pill's top edge at x (rounded ends of radius H/2). */
function topY(x: number, W: number, H: number) {
  const r = H / 2;
  const dx = x < r ? r - x : x > W - r ? x - (W - r) : 0;
  return r - Math.sqrt(Math.max(0, r * r - dx * dx));
}

/** Smooth path through points (midpoint quadratic curves). */
function smooth(pts: [number, number][], move = true) {
  let d = move ? `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}` : `L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx.toFixed(1)} ${ly.toFixed(1)}`;
}

/* ---------------------------------------------------------------- snow */

function Snow({ W, H, fill }: { W: number; H: number; fill: string }) {
  const r = H / 2;
  const x0 = r * 0.42; // snow slides off the steep part of the rounded ends
  const x1 = W - r * 0.42;
  const step = 5;
  const top: [number, number][] = [];
  const bottom: [number, number][] = [];
  for (let x = x0; x <= x1 + 0.1; x += step) {
    const xc = Math.min(x, x1);
    const t = (xc - x0) / (x1 - x0);
    // taper to nothing at both ends, lumpy drifts in between
    const env = Math.min(1, Math.sin(Math.PI * t) * 3.2);
    const lumps = 3.3 + 1.6 * Math.sin(xc * 0.045 + 1.3) + 1.1 * Math.sin(xc * 0.11 + 0.4) + 0.7 * Math.sin(xc * 0.023 + 2.1);
    const edge = topY(xc, W, H);
    top.push([xc, edge - Math.max(0.6, lumps) * env]);
    bottom.push([xc, edge + 1.2 * env]);
  }
  const d = `${smooth(top)} ${smooth(bottom.reverse(), false)} Z`;

  // a few short icicles hanging from the thicker drifts, inside the bar's top padding
  const icicles: string[] = [];
  for (let x = x0 + 40; x < x1 - 40; x += 53 + ((x * 7) % 37)) {
    const len = 2.5 + ((x * 13) % 30) / 10;
    const y = topY(x, W, H) + 0.8;
    icicles.push(`M${(x - 1.6).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + len).toFixed(1)} L${(x + 1.6).toFixed(1)} ${y.toFixed(1)} Z`);
  }

  // glints on the snow
  const glints = Array.from({ length: Math.floor((x1 - x0) / 140) }, (_, i) => {
    const x = x0 + 60 + i * 140 + ((i * 37) % 50);
    return { x, y: topY(x, W, H) - 2.4 };
  }).filter((g) => g.x < x1 - 20);

  return (
    <g>
      <path d={d} fill={fill} style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(11,26,21,.28))" }} />
      <path d={icicles.join(" ")} fill="#EAF5FA" opacity={0.9} />
      {glints.map((g, i) => (
        <circle key={i} cx={g.x} cy={g.y} r={0.9} fill="#fff" className="gw-glint" style={{ animationDelay: `${-i * 0.7}s` }} />
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- lights */

function Lights({ W, H, colors, grad }: { W: number; H: number; colors: string[]; grad: (i: number) => string }) {
  const r = H / 2;
  // Pinned along the bottom edge, from where the rounded ends begin to curve up.
  const x0 = r * 0.7;
  const x1 = W - r * 0.7;
  const bottomY = (x: number) => H - topY(x, W, H) + 1;
  const span = x1 - x0;
  const per = W < 500 ? 3 : 4; // bulbs per swag
  const swagW = W < 500 ? 96 : 150;
  const swags = Math.max(2, Math.round(span / swagW));
  const sw = span / swags;
  const sag = W < 500 ? 7 : 9;

  const pins: [number, number][] = Array.from({ length: swags + 1 }, (_, i) => {
    const x = x0 + i * sw;
    return [x, bottomY(x)];
  });
  let wire = `M${pins[0][0].toFixed(1)} ${pins[0][1].toFixed(1)}`;
  const bulbs: { x: number; y: number; ci: number; d: number; delay: number }[] = [];
  for (let i = 0; i < swags; i++) {
    const [ax, ay] = pins[i];
    const [bx, by] = pins[i + 1];
    const cx = (ax + bx) / 2;
    const cy = (ay + by) / 2 + sag * 2;
    wire += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
    for (let k = 0; k < per; k++) {
      const t = (k + 0.5) / per;
      const x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx;
      const y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by;
      const n = bulbs.length;
      bulbs.push({ x, y, ci: n % colors.length, d: 1.8 + ((n * 7) % 10) / 6, delay: -((n * 13) % 17) / 5 });
    }
  }

  return (
    <g>
      <path d={wire} fill="none" stroke="currentColor" strokeOpacity={0.4} strokeWidth={1.1} strokeLinecap="round" />
      {pins.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.4} fill="currentColor" fillOpacity={0.55} />
      ))}
      {bulbs.map((b, i) => (
        <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}>
          <g className="gw-bulb" style={{ animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }}>
            <circle cx="0" cy="8.5" r="7.5" fill={colors[b.ci]} opacity={0.3} className="gw-bulb-glow" style={{ filter: "blur(2.5px)" }} />
            <rect x="-1.7" y="-0.5" width="3.4" height="3.4" rx="0.9" fill="#3A4A40" />
            <path d="M0 2.6 C3.3 3.6 3.6 7.6 2.3 10.6 C1.6 12.1 .8 12.8 0 12.8 C-.8 12.8 -1.6 12.1 -2.3 10.6 C-3.6 7.6 -3.3 3.6 0 2.6 Z" fill={grad(b.ci)} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** A darker shade of a hex colour, for the bulb's lower glass. */
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.62);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
