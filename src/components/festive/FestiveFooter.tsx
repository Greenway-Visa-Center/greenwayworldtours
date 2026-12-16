"use client";

import { useId, type CSSProperties } from "react";
import { Sleigh } from "./art";
import { useFestival } from "./FestivalProvider";

/*
 * Festive decorations for the footer (both the full and the compact one). Mount as a direct child
 * of the footer (relative, overflow hidden), before the content so the text paints on top.
 *  - Baubles hang from the top edge, inside the footer's top padding. They sway gently and swing
 *    when the pointer brushes them.
 *  - Christmas: a snowy hillside along the bottom with pine trees (some strung with lights) and a
 *    Greenway tuk-tuk carrying a Christmas tree home along the snowy road.
 */

type Bauble = { left: number; len: number; size: number; color: number; kind: "ball" | "stripe" | "drop" | "star"; hideBelow?: 700 | 1024 };

// left: % of width; len: share of the available drop (0..1); size in px.
const BAUBLES: Bauble[] = [
  { left: 3.5, len: 0.35, size: 24, color: 0, kind: "ball" },
  { left: 11, len: 0.8, size: 28, color: 1, kind: "stripe" },
  { left: 19, len: 0.5, size: 22, color: 2, kind: "star", hideBelow: 700 },
  { left: 27, len: 0.95, size: 26, color: 3, kind: "drop", hideBelow: 1024 },
  { left: 36, len: 0.45, size: 30, color: 0, kind: "ball", hideBelow: 700 },
  { left: 46, len: 0.75, size: 24, color: 1, kind: "star" },
  { left: 55, len: 0.3, size: 26, color: 2, kind: "stripe", hideBelow: 1024 },
  { left: 64, len: 0.9, size: 28, color: 3, kind: "ball", hideBelow: 700 },
  { left: 73, len: 0.55, size: 22, color: 0, kind: "drop", hideBelow: 1024 },
  { left: 81, len: 0.85, size: 26, color: 1, kind: "ball" },
  { left: 89, len: 0.4, size: 24, color: 2, kind: "star", hideBelow: 700 },
  { left: 96.5, len: 0.7, size: 28, color: 3, kind: "stripe" },
];

const PALETTES = {
  christmas: ["#D8322E", "#F2C14E", "#3E9B5A", "#BFE3F2"],
  newYear: ["#F2C14E", "#E9EDF0", "#D9A441", "#FFF1C7"],
};

export function FestiveFooter({ variant = "full" }: { variant?: "full" | "compact" }) {
  const f = useFestival();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!f || !f.decor) return null;
  const xmas = f.id === "christmas";
  const colors = PALETTES[xmas ? "christmas" : "newYear"];
  // The baubles stay within the footer's top padding so they never cover links.
  const dropH = variant === "full" ? "h-[clamp(62px,7vw,108px)]" : "h-[50px]";

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          {colors.map((c, i) => (
            <radialGradient key={c} id={`${uid}g${i}`} cx="0.35" cy="0.32" r="0.75">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
              <stop offset="0.22" stopColor={c} />
              <stop offset="1" stopColor={darken(c)} />
            </radialGradient>
          ))}
        </defs>
      </svg>

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-[1] ${dropH}`}>
        {BAUBLES.map((b, i) => (
          <div
            key={i}
            className={`absolute top-0 ${b.hideBelow === 700 ? "max-[699px]:hidden" : b.hideBelow === 1024 ? "max-[1023px]:hidden" : ""} ${variant === "compact" && i % 2 ? "hidden" : ""}`}
            style={{ left: `${b.left}%`, bottom: b.size + 6 }}
          >
            <div
              className={`flex h-full origin-top flex-col items-center ${f.motion ? "gw-bauble" : ""}`}
              style={{ animationDuration: `${3.6 + (i % 4) * 0.55}s`, animationDelay: `${-i * 0.73}s`, marginLeft: -b.size / 2, width: b.size } as CSSProperties}
            >
              <span className="w-px flex-none bg-gradient-to-b from-ivory/10 to-ivory/45" style={{ height: `${Math.max(14, b.len * 100)}%` }} />
              <span
                className="pointer-events-auto block"
                onPointerEnter={(e) => {
                  if (!f.motion) return;
                  const dir = e.movementX >= 0 ? 1 : -1;
                  e.currentTarget.parentElement?.animate(
                    [{ rotate: "0deg" }, { rotate: `${16 * dir}deg` }, { rotate: `${-10 * dir}deg` }, { rotate: `${6 * dir}deg` }, { rotate: `${-3 * dir}deg` }, { rotate: "0deg" }],
                    { duration: 1600, easing: "ease-out", composite: "add" },
                  );
                }}
              >
                <BaubleArt kind={b.kind} size={b.size} fill={`url(#${uid}g${b.color})`} color={colors[b.color]} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {xmas && variant === "full" && <WinterScene motion={f.motion} />}
    </>
  );
}

/* ---------------------------------------------------------------- baubles */

function BaubleArt({ kind, size, fill, color }: { kind: Bauble["kind"]; size: number; fill: string; color: string }) {
  const cap = (
    <>
      <circle cx="16" cy="2.2" r="1.6" fill="none" stroke="#C9A24A" strokeWidth={1} />
      <rect x="12.5" y="3.4" width="7" height="4" rx="1" fill="#D9B458" />
      <rect x="12.5" y="5.6" width="7" height="0.8" fill="#A8843A" />
    </>
  );
  return (
    <svg viewBox="0 0 32 40" width={size} height={(size * 40) / 32} className="block overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,.35)]">
      {kind === "ball" && (
        <>
          {cap}
          <circle cx="16" cy="22" r="14" fill={fill} />
          <path d="M5 19c4 3 18 3 22 0" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="1 2.4" strokeLinecap="round" />
        </>
      )}
      {kind === "stripe" && (
        <>
          {cap}
          <circle cx="16" cy="22" r="14" fill={fill} />
          <path d="M2.6 18.5c6 2.6 20.8 2.6 26.8 0M2.6 25.5c6 2.6 20.8 2.6 26.8 0" fill="none" stroke="#FFF7E0" strokeOpacity={0.85} strokeWidth={2.2} />
          <path d="M5 22c6 2.2 16 2.2 22 0" fill="none" stroke={color === "#F2C14E" ? "#D8322E" : "#F2C14E"} strokeWidth={1.4} />
        </>
      )}
      {kind === "drop" && (
        <>
          {cap}
          <path d="M16 7.5c7 5 11 11.5 11 18.5A11 11 0 0 1 5 26c0-7 4-13.5 11-18.5Z" fill={fill} />
          <path d="M16 12v20" stroke="#fff" strokeOpacity={0.25} strokeWidth={1} />
        </>
      )}
      {kind === "star" && (
        <>
          <circle cx="16" cy="2.2" r="1.6" fill="none" stroke="#C9A24A" strokeWidth={1} />
          <path d="M16 4.5l3.6 8.3 9 .8-6.8 6 2 8.8L16 23.8l-7.8 4.6 2-8.8-6.8-6 9-.8Z" fill={fill} stroke="#FFF1C7" strokeOpacity={0.6} strokeWidth={0.8} strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function darken(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.55);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* ---------------------------------------------------------------- Christmas night in the hills */

/*
 * One landscape drawn in a fixed 1440 × 220 space, scaled to fit the footer's width and cropped
 * from the top/sides when needed (so the arches never stretch). Left to right: a village on the
 * hill, the nine-arch bridge strung with lights over a valley, and a hill with the railway tunnel.
 * The blue hill-country train comes out of the tunnel and crosses the bridge; the tuk-tuk drives
 * along the road in the valley; Santa's sleigh crosses the moon now and then.
 */
const VW = 1440;
const VH = 220;
const DECK = 112; // track level
const BR_X1 = 520;
const BR_X2 = 930;
const ARCHES = 9;

const TREES: { x: number; y: number; h: number; lit?: boolean }[] = [
  { x: 40, y: 113, h: 44 },
  { x: 92, y: 113, h: 30, lit: true },
  { x: 430, y: 113, h: 48, lit: true },
  { x: 476, y: 113, h: 32 },
  { x: 985, y: 113, h: 40 },
  { x: 1030, y: 113, h: 28, lit: true },
  { x: 1268, y: 77, h: 34, lit: true },
  { x: 1322, y: 75, h: 26 },
  { x: 1392, y: 82, h: 36 },
];

// little houses behind the track on the left hill: x, width, height, roof colour
const HOUSES: [number, number, number][] = [
  [150, 30, 18],
  [192, 24, 15],
  [236, 34, 20],
  [286, 26, 16],
  [330, 30, 18],
];

function WinterScene({ motion }: { motion: boolean }) {
  const span = (BR_X2 - BR_X1) / ARCHES;
  const pier = 9;
  const r = (span - pier) / 2;
  const spring = DECK + 32; // where the arches start to curve
  let openings = "";
  for (let i = 0; i < ARCHES; i++) {
    const x0 = BR_X1 + i * span + pier / 2;
    openings += ` M${x0.toFixed(1)} 206 V${spring} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x0 + 2 * r).toFixed(1)} ${spring} V206 Z`;
  }
  const bridge = `M${BR_X1} ${DECK - 6} H${BR_X2} V206 H${BR_X1} Z${openings}`;
  const bulbs = Array.from({ length: Math.floor((BR_X2 - BR_X1) / 13) }, (_, i) => BR_X1 + 6 + i * 13);
  const bulbColors = ["#F2C14E", "#E8453C", "#BFE3F2", "#8FD14F", "#FFF1C7"];

  return (
    <>
      <Moon motion={motion} />
      <div aria-hidden="true" className="gw-winter pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(150px,14vw,212px)]">
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="gw-ella-stone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C9B79B" stopOpacity={0.3} />
              <stop offset="1" stopColor="#8F806B" stopOpacity={0.14} />
            </linearGradient>
            <radialGradient id="gw-ella-window" cx="0.5" cy="0.5" r="0.7">
              <stop offset="0" stopColor="#FFE7A3" />
              <stop offset="1" stopColor="#F2A541" />
            </radialGradient>
            <linearGradient id="gw-ella-beam" x1="1" x2="0">
              <stop offset="0" stopColor="#FFF1C7" stopOpacity={0.4} />
              <stop offset="1" stopColor="#FFF1C7" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* far hills */}
          <path d="M0 220 V88 C120 70 220 84 330 76 C450 66 560 92 700 84 C820 76 900 60 1030 70 C1150 80 1260 64 1440 74 V220 Z" fill="rgba(232,244,238,.035)" />
          <path d="M0 88 C120 70 220 84 330 76 C450 66 560 92 700 84 C820 76 900 60 1030 70 C1150 80 1260 64 1440 74" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={1.4} />

          {/* village behind the track */}
          {HOUSES.map(([x, wd, ht], i) => (
            <g key={i} transform={`translate(${x} ${DECK - 2 - ht})`}>
              <rect width={wd} height={ht} fill="#163A2E" />
              <path d={`M-3 1 L${wd / 2} ${-ht * 0.62} L${wd + 3} 1 Z`} fill="#22493B" />
              <path d={`M-3 1 L${wd / 2} ${-ht * 0.62} L${wd + 3} 1 L${wd / 2} ${-ht * 0.42} Z`} fill="#EAF4F0" opacity={0.8} />
              <rect x={wd * 0.2} y={ht * 0.3} width={wd * 0.22} height={ht * 0.32} fill="url(#gw-ella-window)" className={motion && i % 2 ? "gw-window" : ""} style={{ animationDelay: `${-i * 1.7}s` }} />
              <rect x={wd * 0.58} y={ht * 0.3} width={wd * 0.22} height={ht * 0.32} fill="url(#gw-ella-window)" opacity={i === 2 ? 0.25 : 1} />
              {i === 2 && (
                <>
                  <rect x={wd * 0.7} y={-ht * 0.55} width={4} height={ht * 0.35} fill="#163A2E" />
                  {motion &&
                    [0, 1, 2].map((k) => (
                      <circle key={k} cx={wd * 0.7 + 2} cy={-ht * 0.6} r={3} fill="rgba(234,244,240,.35)" className="gw-smoke" style={{ animationDelay: `${k * 1.2}s` }} />
                    ))}
                </>
              )}
            </g>
          ))}

          {/* left hill (embankment up to the bridge) */}
          <path d={`M0 220 V${DECK + 1} H${BR_X1 + 4} C${BR_X1 + 20} ${DECK + 30} ${BR_X1 + 26} 180 ${BR_X1 + 60} 206 V220 Z`} fill="#133127" />
          {/* right side of the valley */}
          <path d={`M${BR_X2 - 60} 220 V206 C${BR_X2 - 26} 180 ${BR_X2 - 20} ${DECK + 30} ${BR_X2 - 4} ${DECK + 1} H1160 V220 Z`} fill="#133127" />

          {/* the bridge */}
          <path d={bridge} fill="url(#gw-ella-stone)" fillRule="evenodd" />
          <path d={`M${BR_X1} ${DECK - 6} H${BR_X2}`} stroke="rgba(234,244,240,.75)" strokeWidth={2.4} />
          {Array.from({ length: ARCHES - 1 }, (_, i) => (
            <rect key={i} x={BR_X1 + (i + 1) * span - 2.5} y={spring + 6} width={5} height={206 - spring - 6} fill="rgba(0,0,0,.08)" />
          ))}

          {/* the train (drawn before the tunnel hill, which hides it until it comes out) */}
          <g className={motion ? "gw-ella-train" : ""} style={motion ? undefined : { transform: "translateX(-470px)" }}>
            <Train x={1168} y={DECK} />
          </g>

          {/* track */}
          <path d={`M0 ${DECK} H1160`} stroke="#5C6B64" strokeWidth={1.6} />
          <path d={`M0 ${DECK + 2.5} H1160`} stroke="#3B4A43" strokeWidth={3} strokeDasharray="2 5" />

          {/* fairy lights along the bridge */}
          {bulbs.map((x, i) => (
            <circle key={i} cx={x} cy={DECK + 4 + Math.sin(((x - BR_X1) / span) * Math.PI) * 5} r={1.7} fill={bulbColors[i % bulbColors.length]} className={motion ? "gw-twinkle-dot" : ""} style={{ animationDelay: `${-((i * 7) % 11) / 4}s`, filter: `drop-shadow(0 0 3px ${bulbColors[i % bulbColors.length]})` }} />
          ))}

          {/* tunnel hill */}
          <path d={`M1150 220 V${DECK} C1165 96 1190 80 1240 76 C1300 72 1380 80 1440 86 V220 Z`} fill="#16382C" />
          <path d={`M1150 ${DECK} C1165 96 1190 80 1240 76 C1300 72 1380 80 1440 86`} fill="none" stroke="rgba(234,244,240,.4)" strokeWidth={2} />
          <path d={`M1153 ${DECK} V96 A14 14 0 0 1 1181 96 V${DECK} Z`} fill="#07110D" stroke="#5E5547" strokeWidth={2.5} />

          {/* trees */}
          {TREES.map((t, i) => (
            <g key={i} transform={`translate(${t.x - t.h * 0.32} ${t.y - t.h})`}>
              <Pine h={t.h} lit={Boolean(t.lit)} motion={motion} seed={i} />
            </g>
          ))}

          {/* valley road */}
          <path d="M0 220 V206 H1440 V220 Z" fill="rgba(232,244,238,.08)" />
          <path d="M0 206 H1440" stroke="rgba(255,255,255,.3)" strokeWidth={1.6} />
          <g className={motion ? "gw-ella-tuk" : ""} style={motion ? undefined : { transform: "translateX(780px)" }}>
            <g transform="translate(-90 165)">
              <TukTuk />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}

/** The blue hill-country train, heading left, with lit windows. Its wheels sit on (x, y). */
function Train({ x, y }: { x: number; y: number }) {
  const cars = 4;
  const len = 64;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* headlight */}
      <path d="M2 -11 L-90 -26 L-90 4 Z" fill="url(#gw-ella-beam)" />
      {/* locomotive */}
      <g>
        <path d="M0 -4 V-17 C0 -20 3 -23 8 -23 H50 V-4 Z" fill="#2A5AA8" />
        <rect x="0" y="-11" width="50" height="3" fill="#F2C14E" />
        <rect x="5" y="-20" width="9" height="6" rx="1" fill="#BFE3F2" opacity={0.85} />
        <path d="M8 -23 H50 V-25 H10 Z" fill="#EAF4F0" opacity={0.85} />
        <circle cx="1.5" cy="-7" r="1.6" fill="#FFF1C7" />
      </g>
      {Array.from({ length: cars }, (_, i) => {
        const cx = 52 + i * (len + 2);
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <rect x="0" y="-22" width={len} height="18" rx="2" fill={i % 2 ? "#2F63B4" : "#2A5AA8"} />
            <rect x="0" y="-9" width={len} height="2" fill="#B23A3A" />
            {Array.from({ length: 6 }, (_, k) => (
              <rect key={k} x={4 + k * 10} y="-19" width="6" height="6" rx="0.8" fill="url(#gw-ella-window)" />
            ))}
            <path d={`M1 -22 Q${len / 2} -26 ${len - 1} -22 Z`} fill="#EAF4F0" opacity={0.8} />
          </g>
        );
      })}
      {/* wheels */}
      {Array.from({ length: (cars + 1) * 2 }, (_, i) => {
        const car = Math.floor(i / 2);
        const base = car === 0 ? 8 : 52 + (car - 1) * (len + 2) + 8;
        const off = i % 2 ? (car === 0 ? 30 : len - 16) : 0;
        return <circle key={i} cx={base + off} cy="-2" r="2.6" fill="#0B1A15" />;
      })}
    </g>
  );
}

/** A big soft moon high in the footer, crossed by Santa's sleigh every so often. */
function Moon({ motion }: { motion: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute bottom-[clamp(230px,21vw,300px)] right-[7%] size-[clamp(56px,6vw,92px)] max-[699px]:hidden">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_38%_35%,#FFFBEA_0%,#F4EBC8_55%,#D9CDA5_100%)] opacity-[.82] shadow-[0_0_50px_14px_rgba(255,241,199,.16)]" />
      <div className="absolute left-[22%] top-[52%] size-[18%] rounded-full bg-[#CFC29A]/45" />
      <div className="absolute left-[56%] top-[26%] size-[12%] rounded-full bg-[#CFC29A]/40" />
      <div className="absolute left-[60%] top-[62%] size-[9%] rounded-full bg-[#CFC29A]/35" />
      {motion && (
        <div className="absolute left-1/2 top-1/2 h-0 w-[clamp(320px,30vw,460px)] -translate-x-1/2">
          <div className="gw-moon-sleigh absolute left-0 top-0 text-[#0B1A15]">
            <Sleigh className="block h-[22px] w-[48px]" />
          </div>
        </div>
      )}
    </div>
  );
}

function Pine({ h, lit, motion, seed }: { h: number; lit: boolean; motion: boolean; seed: number }) {
  const w = h * 0.64;
  const lights = lit
    ? [
        [12, 21],
        [21, 25],
        [9, 32],
        [17, 35],
        [25, 39],
        [6, 45],
        [14, 47],
        [22, 49],
      ]
    : [];
  const colors = ["#F2C14E", "#E8453C", "#BFE3F2", "#FFF1C7"];
  return (
    <svg viewBox="0 0 32 50" width={w} height={h} className="block overflow-visible">
      <rect x="14.5" y="44" width="3" height="6" fill="#163328" />
      <path d="M16 0 L27 17 H21 L30 31 H23 L32 46 H0 L9 31 H2 L11 17 H5 Z" fill="#1C4537" />
      {/* snow on each tier */}
      <path d="M16 0 L21 7.6 C18.5 9 13.5 9 11 7.6 Z" fill="#EAF4F0" opacity={0.85} />
      <path d="M5 17 H11.5 L13 18.6 L15 17 H21 L22.4 19 C17 20.6 10 20.6 4 19.4 Z" fill="#EAF4F0" opacity={0.6} />
      <path d="M2 31 H9 L11 32.8 L13.6 31 H23 L24.5 33 C17 35 8 35 1 33.2 Z" fill="#EAF4F0" opacity={0.5} />
      <path d="M0 46 H32 L31 47.6 C21 49 11 49 1 47.6 Z" fill="#EAF4F0" opacity={0.45} />
      {lit && <path d="M16 1.2 l1.1 2.4 2.6.2-2 1.7.6 2.5-2.3-1.4-2.3 1.4.6-2.5-2-1.7 2.6-.2Z" fill="#F2C14E" />}
      {lights.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={1.3}
          fill={colors[(i + seed) % colors.length]}
          className={motion ? "gw-twinkle-dot" : ""}
          style={{ animationDelay: `${-((i * 7 + seed * 3) % 10) / 4}s`, filter: `drop-shadow(0 0 2px ${colors[(i + seed) % colors.length]})` }}
        />
      ))}
    </svg>
  );
}

/** Greenway's lime tuk-tuk with a Christmas tree on the roof, facing right. */
function TukTuk() {
  return (
    <svg viewBox="0 0 76 54" width="68" height="48" className="block overflow-visible">
      {/* headlight beam */}
      <path d="M66 36 L118 26 L118 50 Z" fill="url(#gw-tuk-beam)" />
      <defs>
        <linearGradient id="gw-tuk-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#FFF1C7" stopOpacity={0.35} />
          <stop offset="1" stopColor="#FFF1C7" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* tree strapped to the roof */}
      <path d="M22 18 L34 4 L46 18 Z" fill="#2E7A4F" />
      <path d="M25 14 L34 4 L43 14" fill="none" stroke="#EAF4F0" strokeWidth={1.4} strokeOpacity={0.7} />
      <circle cx="30" cy="14" r="1.3" fill="#E8453C" />
      <circle cx="38" cy="12" r="1.3" fill="#F2C14E" />
      <circle cx="34" cy="16" r="1.1" fill="#BFE3F2" />
      <path d="M33 1.5 l1 2 2.2.2-1.7 1.4.5 2.2-2-1.2-2 1.2.5-2.2-1.7-1.4 2.2-.2Z" fill="#F2C14E" />
      <path d="M20 18.5 H48" stroke="#8A5A2B" strokeWidth={1.6} />
      {/* canopy and body */}
      <path d="M12 20 C12 19 13 18 15 18 H52 C57 18 61 22 62 27 L63 32 H12 Z" fill="#17352D" />
      <path d="M10 31 H64 C67 31 69 33 69 36 V40 C69 42 67 43 65 43 H10 C8 43 7 42 7 40 V34 C7 32 8 31 10 31 Z" fill="#B7DF62" />
      <path d="M48 21 H54 C57 21 59 24 60 28 H48 Z" fill="#9CC8D6" opacity={0.75} />
      <path d="M16 22 H44 V30 H16 Z" fill="#0F241D" opacity={0.6} />
      <path d="M7 37 H69" stroke="#86A94B" strokeWidth={1} />
      {/* snow on the roof edge */}
      <path d="M13 18.6 C20 16.6 30 17.2 36 17.8 C44 18.4 50 17 56 18.8 L55 19.8 H14 Z" fill="#fff" opacity={0.85} />
      {/* headlight + tail light */}
      <circle cx="67" cy="35" r="2" fill="#FFF1C7" />
      <rect x="6" y="34" width="2" height="3" rx="0.6" fill="#E8453C" />
      {/* wheels */}
      <circle cx="18" cy="45" r="6" fill="#0B1A15" />
      <circle cx="18" cy="45" r="2.4" fill="#5C6B64" />
      <circle cx="58" cy="45" r="6" fill="#0B1A15" />
      <circle cx="58" cy="45" r="2.4" fill="#5C6B64" />
    </svg>
  );
}
