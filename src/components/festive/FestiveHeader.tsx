"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FESTIVALS, daysToChristmas, newYearTarget } from "@/lib/festivals";
import { Snowflake, Sparkle } from "./art";
import { useFestival } from "./FestivalProvider";

const HeaderLights = dynamic(() => import("./effects/HeaderLights"), { ssr: false });

/** Fairy lights (and Christmas snow) on the menu bar. Mount inside the relative <nav>. */
export function FestiveHeaderDecor() {
  const f = useFestival();
  if (!f?.decor) return null;
  return <HeaderLights palette={f.id === "christmas" ? "christmas" : "gold"} motion={f.motion} snow={f.id === "christmas"} />;
}

const COLLAPSE_KEY = "gwt_fx_note";

/**
 * The greeting bar under the menu: greeting, countdown, optional link, an effects on/off switch,
 * and a button to fold it into a small badge. Hidden while scrolling down the page.
 */
export function FestiveAnnouncement() {
  const f = useFestival();
  const [scrolled, setScrolled] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [now, setNow] = useState(0);
  const id = f?.id;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!id) return;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- per-visit choice from sessionStorage
      setCollapsed(sessionStorage.getItem(`${COLLAPSE_KEY}_${id}`) === "1");
    } catch {}
  }, [id]);

  // The New Year countdown ticks every second; Christmas only needs the day.
  useEffect(() => {
    if (!id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is browser-only state
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), id === "newYear" ? 1000 : 60_000);
    return () => clearInterval(t);
  }, [id]);

  if (!f) return null;
  const info = FESTIVALS[f.id];
  const greeting = f.settings.greeting || info.greeting;
  const count = now ? countdown(f.id, f.celebrating, now) : null;
  const fold = (v: boolean) => {
    setCollapsed(v);
    try {
      sessionStorage.setItem(`${COLLAPSE_KEY}_${f.id}`, v ? "1" : "0");
    } catch {}
  };
  const Glyph = f.id === "christmas" ? Snowflake : Sparkle;
  const accent = f.id === "christmas" ? "text-[#FF8A80]" : "text-[#F2C14E]";

  return (
    <div
      className="pointer-events-none mx-auto mt-[22px] flex max-w-[1360px] justify-center px-2 min-[1024px]:justify-start min-[1024px]:px-3 transition-[opacity,translate] duration-500"
      style={{ opacity: scrolled ? 0 : 1, translate: scrolled ? "0 -10px" : "0 0" }}
      aria-hidden={scrolled ? true : undefined}
      inert={scrolled}
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => fold(false)}
          aria-label={`Show the ${info.name} greeting`}
          className={`pointer-events-auto grid size-9 place-items-center rounded-full border border-white/15 bg-[rgba(11,26,21,.78)] shadow-[0_8px_22px_rgba(11,26,21,.3)] backdrop-blur ${accent}`}
        >
          <Glyph className="size-[18px]" />
        </button>
      ) : (
        <div
          role="region"
          aria-label={`${info.name} greeting`}
          className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-[rgba(11,26,21,.8)] py-1.5 pl-3 pr-1.5 text-[13px] min-[400px]:pl-3.5 text-ivory shadow-[0_10px_28px_rgba(11,26,21,.32)] backdrop-blur-md min-[640px]:gap-3"
        >
          <Glyph className={`size-4 shrink-0 ${accent} ${f.motion ? "gw-spin-slow" : ""}`} />
          <span className="min-w-0 truncate font-semibold max-[559px]:hidden">{f.celebrating ? `${info.short} ${newYearTarget(now || undefined).year}!` : greeting}</span>
          <span className="min-w-0 truncate font-semibold max-[399px]:hidden min-[560px]:hidden">{f.celebrating ? `${info.short} ${newYearTarget(now || undefined).year}!` : info.short}</span>
          {count && (
            <span className={`shrink-0 whitespace-nowrap font-mono text-[11.5px] font-semibold tracking-[.06em] ${accent}`} aria-live="off">
              {count[0]}
              {count[1] && <span className="max-[399px]:hidden">{count[1]}</span>}
            </span>
          )}
          {f.settings.linkHref && f.settings.linkLabel && (
            <FestiveLink href={f.settings.linkHref} label={f.settings.linkLabel} />
          )}
          <button
            type="button"
            onClick={() => f.setEffectsOff(!f.effectsOff)}
            aria-pressed={!f.effectsOff}
            title={f.effectsOff ? "Turn festive effects on" : "Turn festive effects off"}
            className="shrink-0 rounded-full border border-white/20 px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[.12em] text-ivory/85 hover:bg-white/10"
          >
            <span className="sr-only">Festive effects: </span>
            {f.effectsOff ? "Effects off" : "Effects on"}
          </button>
          <button type="button" onClick={() => fold(true)} aria-label="Hide the greeting" className="grid size-7 shrink-0 place-items-center rounded-full text-ivory/70 hover:bg-white/10 hover:text-ivory">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          {f.preview && (
            <span title="Preview: only you see this" className="shrink-0 rounded-full bg-amber font-mono text-[10px] font-bold uppercase tracking-[.12em] text-night max-[479px]:mr-1 max-[479px]:size-2 min-[480px]:px-2 min-[480px]:py-1">
              <span className="max-[479px]:sr-only">Preview</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function FestiveLink({ href, label }: { href: string; label: string }) {
  const cls = "shrink-0 whitespace-nowrap rounded-full bg-lime px-3 py-1 text-[12px] font-bold text-forest max-[459px]:hidden";
  return href.startsWith("/") ? (
    <Link href={href} className={cls}>
      {label}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {label}
    </a>
  );
}

/** ["9 days", " to Christmas"], ["03:12:45", " to 2027"], or null. The tail hides on very small screens. */
function countdown(id: string, celebrating: boolean, now: number): [string, string] | null {
  if (id === "christmas") {
    const d = daysToChristmas(now);
    if (d > 1) return [`${d} days`, " to Christmas"];
    if (d === 1) return ["Tomorrow", " is Christmas"];
    if (d === 0) return ["Christmas Day", ""];
    return null;
  }
  if (celebrating) return null;
  const { year, at } = newYearTarget(now);
  const ms = Math.max(0, at - now);
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return [`${days} day${days === 1 ? "" : "s"}`, ` to ${year}`];
  const s = Math.floor(ms / 1000);
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return [`${hh}:${mm}:${ss}`, ` to ${year}`];
}
