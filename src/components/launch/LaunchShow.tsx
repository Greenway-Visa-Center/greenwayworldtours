"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { reducedMotion } from "@/lib/motion/core";
import { openingLabels } from "@/lib/launch";
import { FlapText } from "./FlapText";

const Fireworks = dynamic(() => import("@/components/festive/effects/Fireworks"), { ssr: false });
const Confetti = dynamic(() => import("@/components/festive/effects/Confetti"), { ssr: false });

/*
 * The opening show (about 17 seconds):
 *   1. 3 · 2 · 1 countdown; the board flips from BOARDING SOON to NOW DEPARTING.
 *   2. Fireworks spell OPEN, "Greenway World Tours is now open", the GRAND OPENING stamp lands,
 *      confetti cannons fire from the corners.
 *   3. Ribbon cutting: a red ribbon with a bow stretches across the screen, golden scissors fly in
 *      and snip it, the halves fall away and the dark background splits open at the cut,
 *      uncovering the website.
 * "launch" asks for the real website while the screen is still covered (onReveal);
 * "rehearsal" uncovers whatever is underneath (the holding page).
 * With reduced motion: the words and the stamp, then a gentle fade.
 */

type Step = "count" | "open" | "ribbon" | "cut" | "leaving";
type Blades = "open" | "shut";

const COUNT_MS = 3200;
/** From the fireworks to the ribbon. */
const OPEN_MS = 6000;
/** From the ribbon appearing to the cut: it stretches out, the bow pops, the scissors glide in and wait a beat. */
const CUT_AT = 5100;
/** After the cut: the ribbon starts to drop, then the backdrop parts. */
const SPLIT_DELAY = 350;
const SPLIT_MS = 2000;
/** Whatever is still in the air (confetti, sparks) fades out at the end. */
const FADE_MS = 1200;
const END_FADE_MS = 800;

const BG = "radial-gradient(120% 90% at 50% 100%, #1d4236, #0B1A15 68%)";

export function LaunchShow({ kind, openingDate, onReveal, onDone }: { kind: "launch" | "rehearsal"; openingDate: string; onReveal?: () => void; onDone: () => void }) {
  const [rm] = useState(() => reducedMotion());
  const [step, setStep] = useState<Step>(rm ? "open" : "count");
  const [n, setN] = useState(3);
  const [blades, setBlades] = useState<Blades>("open");
  const [split, setSplit] = useState(false);
  const [ribbonUp, setRibbonUp] = useState(false);
  const labels = openingLabels(openingDate);

  useEffect(() => {
    const t: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => t.push(setTimeout(fn, ms));
    const fire = (detail: { x: number; y: number; angle?: number; spread?: number; count?: number; power?: number }, delay = 0) =>
      t.push(setTimeout(() => window.dispatchEvent(new CustomEvent("gw-confetti", { detail })), delay));
    const burst = (points: readonly (readonly [number, number, number])[]) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const [x, y, d] of points) fire({ x: w * x, y: h * y }, d);
    };
    /** At the cut: confetti cannons on both sides fire across the screen in three waves. */
    const cannons = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const power = Math.max(1.6, Math.min(3.2, w / 520));
      const count = w < 700 ? 60 : 110;
      const waves: [number, number, number][] = [
        // [delay ms, height (share of the screen), aim above horizontal (radians)]
        [0, 0.78, 0.55],
        [80, 0.42, 0.3],
        [380, 0.62, 0.75],
        [460, 0.25, 0.2],
        [820, 0.88, 0.95],
        [900, 0.5, 0.45],
      ];
      for (const [d, y, lift] of waves) {
        fire({ x: -8, y: h * y, angle: -lift, spread: 0.32, count, power }, d);
        fire({ x: w + 8, y: h * y, angle: Math.PI + lift, spread: 0.32, count, power }, d + 40);
      }
    };

    if (rm) {
      if (kind === "launch" && onReveal) at(1500, onReveal);
      at(5000, () => setStep("leaving"));
      at(5000 + FADE_MS, onDone);
      return () => t.forEach(clearTimeout);
    }

    const open = COUNT_MS;
    const ribbon = open + OPEN_MS;
    const cut = ribbon + CUT_AT;
    at(1000, () => setN(2));
    at(2000, () => setN(1));
    at(open, () => setStep("open"));
    // confetti cannons as the stamp lands
    at(open + 2300, () => burst([[0.04, 1.01, 0], [0.96, 1.01, 120], [0.2, 1.01, 420], [0.8, 1.01, 520]]));
    // Ask for the real website while the screen is still covered.
    if (kind === "launch" && onReveal) at(open + 3500, onReveal);
    at(ribbon, () => {
      setStep("ribbon");
      setRibbonUp(true);
    });
    // snip… snip!
    at(cut - 900, () => setBlades("shut"));
    at(cut - 520, () => setBlades("open"));
    at(cut - 120, () => setBlades("shut"));
    at(cut, () => {
      setStep("cut");
      burst([[0.5, 0.52, 0], [0.5, 0.52, 110]]);
      cannons();
    });
    at(cut + SPLIT_DELAY, () => setSplit(true));
    const end = cut + SPLIT_DELAY + SPLIT_MS;
    at(end, () => setStep("leaving"));
    at(end + END_FADE_MS, onDone);
    return () => t.forEach(clearTimeout);
    // The show runs once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A rehearsal can be cut short.
  useEffect(() => {
    if (kind !== "rehearsal") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [kind, onDone]);

  const cut = step === "cut" || (step === "leaving" && ribbonUp);
  const showText = step === "open" || (rm && step === "leaving");
  const panel = "absolute inset-y-0 w-1/2 will-change-transform transition-transform ease-[cubic-bezier(.65,0,.35,1)]";

  return (
    <div
      role="status"
      aria-live="polite"
      className="gw-launch-show fixed inset-0 z-[10005] overflow-hidden text-ivory transition-opacity ease-out"
      style={{ opacity: step === "leaving" ? 0 : 1, transitionDuration: `${ribbonUp ? END_FADE_MS : FADE_MS}ms`, pointerEvents: split ? "none" : undefined }}
    >
      {/* The backdrop is two halves that part at the cut. */}
      <div
        aria-hidden="true"
        className={`${panel} left-0 ${split ? "-translate-x-full shadow-[16px_0_40px_rgba(0,0,0,.45)]" : ""}`}
        style={{ backgroundImage: BG, backgroundSize: "100vw 100%", backgroundPosition: "0 0", transitionDuration: `${SPLIT_MS}ms` }}
      />
      <div
        aria-hidden="true"
        className={`${panel} right-0 ${split ? "translate-x-full shadow-[-16px_0_40px_rgba(0,0,0,.45)]" : ""}`}
        style={{ backgroundImage: BG, backgroundSize: "100vw 100%", backgroundPosition: "100% 0", transitionDuration: `${SPLIT_MS}ms` }}
      />

      {step === "count" && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-[clamp(18px,3vh,34px)]">
            <span className="font-mono text-[clamp(11px,1.1vw,14px)] font-medium tracking-[.32em] text-amber">GW 0101 · FINAL CALL</span>
            <span key={n} className="gw-launch-count font-serif text-[clamp(140px,26vw,360px)] leading-[.8]">
              {n}
            </span>
            <FlapText value={n === 1 ? "NOW DEPARTING" : "BOARDING SOON"} cells={13} className="font-mono text-[clamp(16px,2.2vw,30px)] font-semibold text-amber" />
          </div>
        </div>
      )}

      {step !== "count" && (
        <>
          {!rm && <Fireworks mode="finale" duration={OPEN_MS - 600} label="OPEN" />}
          {!rm && <Confetti mode="pops" />}
          <div className="absolute inset-0 z-[49] grid place-items-center px-5 transition-[opacity,transform] duration-[900ms] ease-in-out" style={showText ? undefined : { opacity: 0, transform: "translateY(-14px)" }}>
            <div className="flex flex-col items-center gap-4 pt-[16vh] text-center">
              <span className="gw-launch-rise font-mono text-[clamp(11px,1.2vw,15px)] font-medium tracking-[.3em] text-lime [animation-delay:.9s]">GW 0101 · NOW DEPARTING</span>
              <h2 className="gw-launch-rise m-0 font-serif text-[clamp(44px,8.4vw,132px)] font-normal leading-[.95] tracking-[-.01em] [animation-delay:1.1s] [text-shadow:0_6px_40px_rgba(11,26,21,.6)]">
                Greenway World Tours
                <br />
                <em className="italic text-lime">is now open.</em>
              </h2>
              <span className="gw-launch-stamp mt-[clamp(8px,2vh,24px)] inline-flex flex-col items-center rounded-[14px] border-[3px] border-amber px-[clamp(16px,2vw,28px)] py-[clamp(8px,1vw,12px)] font-mono font-bold uppercase leading-tight text-amber [animation-delay:2.2s]">
                <span className="text-[clamp(16px,1.9vw,26px)] tracking-[.22em]">Grand opening</span>
                <span className="text-[clamp(10px,1vw,13px)] tracking-[.34em] opacity-90">{labels.stamp} · Colombo</span>
              </span>
            </div>
          </div>
        </>
      )}

      {ribbonUp && <RibbonCut cut={cut} blades={blades} />}
    </div>
  );
}

/* ---------------------------------------------------------------- the ribbon */

const SATIN = "linear-gradient(180deg, #7d1216 0%, #b8231f 18%, #e0473f 40%, #f27a6c 50%, #d23a33 64%, #a61e22 86%, #7d1216 100%)";

function RibbonCut({ cut, blades }: { cut: boolean; blades: Blades }) {
  // the halves overlap by a pixel so no seam shows before the cut
  const half = "absolute inset-y-0 w-[calc(50%+1px)]";
  const band = "h-full w-full shadow-[inset_0_2.5px_0_#F2C14E,inset_0_-2.5px_0_#F2C14E,0_10px_26px_rgba(0,0,0,.45)]";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[50]">
      <div className="absolute inset-x-0 top-1/2 h-[clamp(30px,4vw,56px)] -translate-y-1/2">
        {/* Each half stretches out from the middle, then (at the cut) swings down from its outer end. */}
        <div className={`${half} left-0`}>
          <div className="gw-ribbon-in-l h-full w-full">
            <div className={`relative h-full w-full ${cut ? "gw-ribbon-fall-l" : ""}`}>
              <div className={band} style={{ background: SATIN }} />
              {/* The bow sits left of the cut, so it swings down with this half. */}
              <div className="absolute right-[clamp(70px,11vw,190px)] top-1/2 w-[clamp(110px,12vw,190px)] -translate-y-[44%]">
                <div className="gw-bow-pop">
                  <Bow />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`${half} right-0`}>
          <div className="gw-ribbon-in-r h-full w-full">
            <div className={`${band} ${cut ? "gw-ribbon-fall-r" : ""}`} style={{ background: SATIN }} />
          </div>
        </div>
      </div>

      {/* Scissors: the blades meet over the middle of the screen. */}
      <div className="absolute left-1/2 top-1/2 w-[clamp(150px,17vw,260px)] -translate-x-[24%] -translate-y-1/2">
        <div className={cut ? "gw-scissors-out" : "gw-scissors-in"}>
          <Scissors open={blades === "open"} />
        </div>
      </div>
    </div>
  );
}

function Bow() {
  return (
    <svg viewBox="0 0 200 150" className="block w-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,0,0,.45)]">
      <defs>
        <linearGradient id="gw-bow-satin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f27a6c" />
          <stop offset=".45" stopColor="#d23a33" />
          <stop offset="1" stopColor="#8e171b" />
        </linearGradient>
      </defs>
      <g stroke="#F2C14E" strokeWidth="2.5" strokeLinejoin="round" fill="url(#gw-bow-satin)">
        {/* tails */}
        <path d="M92 74 L60 142 L76 134 L84 150 L106 78 Z" />
        <path d="M108 74 L140 142 L124 134 L116 150 L94 78 Z" />
        {/* loops */}
        <path d="M100 64 C72 14 14 14 18 54 C22 90 72 86 100 70 Z" />
        <path d="M100 64 C128 14 186 14 182 54 C178 90 128 86 100 70 Z" />
      </g>
      {/* inner folds */}
      <path d="M96 64 C76 36 40 34 40 54 C42 70 70 72 96 66 Z" fill="#7d1216" opacity=".55" />
      <path d="M104 64 C124 36 160 34 160 54 C158 70 130 72 104 66 Z" fill="#7d1216" opacity=".55" />
      {/* knot */}
      <rect x="86" y="52" width="28" height="30" rx="9" fill="url(#gw-bow-satin)" stroke="#F2C14E" strokeWidth="2.5" />
      <path d="M92 58 C98 56 104 56 108 58" stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Golden ceremonial scissors, blades pointing left; each blade turns about the pivot (120,60). */
function Scissors({ open }: { open: boolean }) {
  const pivot = { transformBox: "view-box", transformOrigin: "120px 60px", transition: "transform 260ms cubic-bezier(.45,0,.25,1)" } as const;
  return (
    <svg viewBox="0 0 240 120" className="block w-full overflow-visible drop-shadow-[0_12px_20px_rgba(0,0,0,.5)]">
      <defs>
        <linearGradient id="gw-blade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#cfd6db" />
          <stop offset="1" stopColor="#8c979f" />
        </linearGradient>
        <linearGradient id="gw-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE29A" />
          <stop offset=".5" stopColor="#E0A83A" />
          <stop offset="1" stopColor="#A8701C" />
        </linearGradient>
      </defs>
      {/* lower blade + upper handle */}
      <g style={{ ...pivot, transform: `rotate(${open ? -17 : 0}deg)` }}>
        <path d="M124 60 C96 68 52 70 8 62 C40 56 90 54 124 56 Z" fill="url(#gw-blade)" stroke="#6f7a82" strokeWidth="1.2" />
        <path d="M122 56 C140 44 152 36 166 32" stroke="url(#gw-gold)" strokeWidth="10" strokeLinecap="round" fill="none" />
        <ellipse cx="190" cy="28" rx="26" ry="18" fill="none" stroke="url(#gw-gold)" strokeWidth="9" />
      </g>
      {/* upper blade + lower handle */}
      <g style={{ ...pivot, transform: `rotate(${open ? 17 : 0}deg)` }}>
        <path d="M124 60 C96 52 52 50 8 58 C40 64 90 66 124 64 Z" fill="url(#gw-blade)" stroke="#6f7a82" strokeWidth="1.2" />
        <path d="M122 64 C140 76 152 84 166 88" stroke="url(#gw-gold)" strokeWidth="10" strokeLinecap="round" fill="none" />
        <ellipse cx="190" cy="92" rx="26" ry="18" fill="none" stroke="url(#gw-gold)" strokeWidth="9" />
      </g>
      <circle cx="120" cy="60" r="6.5" fill="url(#gw-gold)" stroke="#7a5212" strokeWidth="1.2" />
    </svg>
  );
}
