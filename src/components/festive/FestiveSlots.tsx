"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { daysToChristmas, daysToNewYear, newYearTarget } from "@/lib/festivals";
import { Bow } from "./art";
import { useFestival, useFinale, type FestivalState } from "./FestivalProvider";

/*
 * Small "slots" placed inside existing sections. Each renders nothing unless a festival theme is
 * showing; the heavier canvas effects are loaded only when needed.
 */

const Snowfall = dynamic(() => import("./effects/Snowfall"), { ssr: false });
const Fireworks = dynamic(() => import("./effects/Fireworks"), { ssr: false });
const Confetti = dynamic(() => import("./effects/Confetti"), { ssr: false });

const animated = (f: FestivalState | null, id: FestivalState["id"]) => Boolean(f && f.id === id && f.motion && f.settings.strength !== "subtle");

/* ---------------------------------------------------------------- home hero */

/** Snow falling through the airplane window (inside the hero's clipped view layer). */
export function FestiveWindowSnow() {
  const f = useFestival();
  return animated(f, "christmas") ? <Snowfall mode="window" density={f!.settings.strength === "full" ? 1.3 : 1} /> : null;
}

/** Frost creeping in from the edges of the window glass. */
export function FestiveWindowFrost() {
  const f = useFestival();
  if (!f || f.id !== "christmas" || !f.decor) return null;
  return <span aria-hidden="true" className={`gw-frost ${f.motion ? "gw-frost-in" : ""}`} />;
}

/** Fireworks in the night sky around the window (New Year). */
export function FestiveHeroSky() {
  const f = useFestival();
  return animated(f, "newYear") ? (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Fireworks mode="sky" year={newYearTarget().year} />
    </div>
  ) : null;
}

/* ---------------------------------------------------------------- departures board */

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, "0");

/** A festive flight at the top of the departures board. */
export function FestiveBoardRow({ cols }: { cols: string }) {
  const f = useFestival();
  const [i, setI] = useState(0);
  const motion = Boolean(f?.motion);
  useEffect(() => {
    if (!motion) return;
    const t = setInterval(() => setI((n) => n + 1), 5200);
    return () => clearInterval(t);
  }, [motion]);
  if (!f || !f.decor) return null;

  const xmas = f.id === "christmas";
  const year = newYearTarget().year;
  const days = xmas ? daysToChristmas() : daysToNewYear();
  const messages = xmas ? ["NORTH POLE", "MERRY CHRISTMAS"] : f.celebrating ? [`HAPPY NEW YEAR`, `WELCOME ${year}`] : [`NEW YEAR ${year}`, "ALL ABOARD"];
  const width = Math.max(...messages.map((m) => m.length));
  const msg = (motion ? messages[i % messages.length] : messages[1]).padEnd(width, " ");
  const count = xmas ? (days > 0 ? pad2(days) : "XMAS") : f.celebrating ? String(year) : pad2(days);
  const status = xmas ? { text: "ON TIME", cls: "bg-[#E8453C] text-white" } : f.celebrating ? { text: "LANDED", cls: "bg-lime text-night" } : { text: "BOARDING", cls: "bg-amber text-night" };
  const flight = xmas ? "GW 2512" : "GW 0101";
  const label = xmas ? `Merry Christmas${days > 0 ? `: ${days} days to go` : ""}` : f.celebrating ? `Happy New Year ${year}` : `New Year ${year}: ${days} days to go`;

  return (
    <div className={`${cols} relative items-center border-b border-ivory/7 px-1 py-[18px]`}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="font-mono text-[clamp(12px,1.1vw,15px)] font-medium leading-none tracking-[.06em] text-lime max-[639px]:hidden">
        {flight}
      </span>
      <div aria-hidden="true" className="flex min-w-0 flex-col gap-2">
        <span className="font-mono text-[11px] font-medium leading-none tracking-[.06em] text-lime min-[640px]:hidden">{flight}</span>
        <FlapText text={msg} animate={motion} className="font-mono text-[clamp(13px,1.5vw,20px)] font-semibold leading-none" />
        <span className={`self-start rounded px-2 py-1 font-mono text-[10px] font-semibold leading-none tracking-[.18em] ${status.cls}`}>{status.text}</span>
      </div>
      <FlapText text={count} animate={motion} className="font-mono text-[clamp(24px,4.4vw,60px)] font-semibold leading-none text-ivory" />
    </div>
  );
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Split-flap letters: when the text changes, each cell shuffles, then settles. */
function FlapText({ text, animate, className = "" }: { text: string; animate: boolean; className?: string }) {
  const [shown, setShown] = useState(() => Array.from(text));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = Array.from(text);
    if (!animate) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- show the new text at once without motion
      setShown(target);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    target.forEach((ch, i) => {
      let n = 3 + ((i * 7) % 5);
      const step = () => {
        const next = n <= 0 || ch === " " ? ch : LETTERS[(Math.random() * LETTERS.length) | 0];
        setShown((prev) => {
          const copy = [...prev];
          while (copy.length < target.length) copy.push(" ");
          copy.length = target.length;
          copy[i] = next;
          return copy;
        });
        ref.current?.children[i]?.firstElementChild?.animate([{ transform: "rotateX(85deg)", opacity: 0.4 }, { transform: "rotateX(0)", opacity: 1 }], { duration: 70, easing: "ease-out" });
        if (n-- > 0 && ch !== " ") timers.push(setTimeout(step, 55));
      };
      timers.push(setTimeout(step, i * 45));
    });
    return () => timers.forEach(clearTimeout);
  }, [text, animate]);

  return (
    <span ref={ref} aria-hidden="true" className={`inline-flex flex-wrap gap-[3px] ${className}`}>
      {shown.map((c, i) => (
        <span
          key={i}
          className={`relative inline-flex h-[1.3em] w-[0.86em] items-center justify-center overflow-hidden rounded-[4px] [perspective:200px] ${c === " " ? "bg-transparent" : "bg-board-cell shadow-[inset_0_-1px_0_rgba(255,255,255,.06),0_2px_0_rgba(0,0,0,.4)]"}`}
        >
          <span className="inline-block">{c === " " ? " " : c}</span>
          {c !== " " && <span className="absolute inset-x-0 top-1/2 h-px bg-black/55" />}
        </span>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- journey pass */

/** Christmas: a ribbon and bow across the ticket stub that untie on hover, and a holiday stamp. */
export function FestiveRibbon() {
  const f = useFestival();
  if (!f || f.id !== "christmas" || !f.decor) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
      <span className="gw-ribbon absolute max-[699px]:inset-x-0 max-[699px]:-top-[8px] max-[699px]:h-[13px] min-[700px]:inset-y-0 min-[700px]:-left-[8px] min-[700px]:w-[13px]" />
      <span className="gw-bow absolute max-[699px]:-top-[25px] max-[699px]:left-[26px] min-[700px]:-left-[31px] min-[700px]:top-[22px]">
        <Bow className="block h-[34px] w-[48px] drop-shadow-[0_4px_6px_rgba(11,26,21,.25)]" />
      </span>
      <span className="gw-stamp absolute bottom-[88px] right-4 rounded-md border-2 border-[#C42B2B] px-2 py-1 text-center font-mono text-[8.5px] font-bold uppercase leading-[1.35] tracking-[.16em] text-[#C42B2B] max-[699px]:hidden">
        Holiday
        <br />
        departure
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- whole page */

const FINALE_KEY = "gwt_ny_finale";

/** Page-wide effects: gentle snowfall (Christmas); confetti and the midnight finale (New Year). */
export function FestiveLayer() {
  const f = useFestival();
  const { play: wantFinale, force: forceFinale } = useFinale();
  const [finale, setFinale] = useState(false);
  const year = newYearTarget().year;

  useEffect(() => {
    if (!wantFinale) return;
    const key = `${FINALE_KEY}_${year}`;
    let seen = false;
    try {
      seen = sessionStorage.getItem(key) === "1";
      sessionStorage.setItem(key, "1");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the once-per-visit celebration
    if (!seen || forceFinale) setFinale(true);
  }, [wantFinale, year, forceFinale]);

  // New Year: a "Plan your trip" click pops confetti from the button.
  const party = Boolean(f && f.id === "newYear" && f.motion);
  useEffect(() => {
    if (!party) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='/plan-your-trip']");
      if (!a) return;
      const r = a.getBoundingClientRect();
      const x = e.detail ? e.clientX : r.left + r.width / 2;
      const y = e.detail ? e.clientY : r.top + r.height / 2;
      window.dispatchEvent(new CustomEvent("gw-confetti", { detail: { x, y } }));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [party]);

  // The finale below still renders when this page is outside the theme's scope (f is null).
  const density = f?.settings.strength === "full" ? 1.2 : 1;
  const everywhere = Boolean(f && (f.settings.strength === "full" || (f.settings.strength === "normal" && f.isHome)));
  const snow = Boolean(f && f.id === "christmas" && f.motion && everywhere);

  if (!f && !finale) return null;
  return (
    <>
      {snow && <Snowfall mode="page" density={density} />}
      {party && everywhere && <Confetti mode="ambient" density={density} />}
      {party && <Confetti mode="pops" />}
      {finale && (
        <>
          <Fireworks mode="finale" duration={10000} year={year} onDone={() => setFinale(false)} />
          <div aria-hidden="true" className="gw-finale-scrim pointer-events-none fixed inset-0 z-[47] bg-[radial-gradient(70%_65%_at_50%_50%,rgba(11,26,21,.95)_0%,rgba(11,26,21,.86)_55%,rgba(11,26,21,.7)_100%)]" />
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[49] grid place-items-center">
            <div className="gw-finale-text flex flex-col pt-[12vh] items-center gap-3 text-center text-ivory">
              <span className="font-mono text-[clamp(11px,1.2vw,14px)] font-medium tracking-[.3em] text-[#F2C14E]">GW 0101 · NOW LANDING</span>
              <span className="font-serif text-[clamp(48px,9vw,140px)] leading-[.95] [text-shadow:0_6px_40px_rgba(11,26,21,.55)]">
                Happy New Year
                <br />
                <em className="italic text-[#F2C14E]">{year}</em>
              </span>
            </div>
          </div>
        </>
      )}
    </>
  );
}
