"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { activeFestival, isFestivalId, newYearTarget, type FestivalId, type FestivalSettings, type FestivalsConfig } from "@/lib/festivals";
import { useMedia } from "@/lib/motion/useMedia";

/*
 * Decides which festival theme is showing, in the browser:
 *  - the saved settings (Admin → Festivals) and today's date in Sri Lanka;
 *  - a staff preview: ?festival=christmas (kept for the visit; ?festival=off ends it);
 *  - the visitor's "effects off" choice (remembered on this device);
 *  - prefers-reduced-motion (still decorations, no animation).
 * The server render never includes a theme, so cached pages stay the same for everyone.
 */

const FX_OFF_KEY = "gwt_fx_off";
const PREVIEW_KEY = "gwt_fx_preview";

export interface FestivalState {
  id: FestivalId;
  settings: FestivalSettings;
  /** Show decorations (false when the visitor turned effects off). */
  decor: boolean;
  /** Animate them (decorations on and the visitor doesn't prefer reduced motion). */
  motion: boolean;
  /** A staff preview from ?festival= */
  preview: boolean;
  /** New Year: midnight has passed. */
  celebrating: boolean;
  /** Preview of the midnight finale (?finale=1). */
  forceFinale: boolean;
  isHome: boolean;
  effectsOff: boolean;
  setEffectsOff: (off: boolean) => void;
}

const Ctx = createContext<FestivalState | null>(null);

/** The festival showing on this page, or null. */
export function useFestival(): FestivalState | null {
  return useContext(Ctx);
}

/**
 * The New Year midnight finale. Unlike useFestival() this ignores the
 * "Home page only" setting: the moment plays on whatever page the
 * visitor happens to be on at midnight.
 */
export interface FinaleState {
  /** Midnight has passed (or a preview) and the visitor allows animation. */
  play: boolean;
  /** Preview of the finale (?finale=1). */
  force: boolean;
}

const FinaleCtx = createContext<FinaleState>({ play: false, force: false });

export function useFinale(): FinaleState {
  return useContext(FinaleCtx);
}

function store(kind: "local" | "session", key: string, value?: string | null): string | null {
  try {
    const s = kind === "local" ? localStorage : sessionStorage;
    if (value === undefined) return s.getItem(key);
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {}
  return null;
}

export function FestivalProvider({ config, children }: { config: FestivalsConfig; children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useMedia("(prefers-reduced-motion: reduce)", false);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [preview, setPreview] = useState<FestivalId | null>(null);
  const [forceFinale, setForceFinale] = useState(false);
  const [effectsOff, setOff] = useState(false);

  // Read the browser-only inputs after hydration, and on every navigation (for ?festival=).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("festival");
    if (p === "off") store("session", PREVIEW_KEY, null);
    else if (isFestivalId(p)) store("session", PREVIEW_KEY, p);
    const saved = store("session", PREVIEW_KEY);
    /* eslint-disable react-hooks/set-state-in-effect -- browser-only state (URL, storage, clock), read after hydration */
    setPreview(isFestivalId(saved) ? saved : null);
    if (q.get("finale") === "1") setForceFinale(true);
    setOff(store("local", FX_OFF_KEY) === "1");
    setNow(Date.now());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname]);

  // Re-check every 20 s so a schedule (or midnight on 31 December) switches without a reload.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(t);
  }, []);

  const setEffectsOff = useCallback((off: boolean) => {
    store("local", FX_OFF_KEY, off ? "1" : null);
    setOff(off);
  }, []);

  // The theme that is on right now, before the "Home page only" setting is applied.
  const current = useMemo(() => {
    if (!ready) return null;
    let active = activeFestival(config, now);
    let isPreview = false;
    if (preview) {
      const base = config[preview];
      active = base ? { id: preview, settings: { ...base, mode: "on" } } : null;
      isPreview = Boolean(active);
    }
    if (!active) return null;
    const celebrating = active.id === "newYear" && now >= newYearTarget(now).at;
    return { active, isPreview, celebrating };
  }, [ready, config, now, preview]);

  const value = useMemo<FestivalState | null>(() => {
    if (!current) return null;
    const { active, isPreview, celebrating } = current;
    const isHome = pathname === "/";
    if (active.settings.scope === "home" && !isHome && !isPreview) return null;
    return {
      id: active.id,
      settings: active.settings,
      decor: !effectsOff,
      motion: !effectsOff && !reduced,
      preview: isPreview,
      celebrating,
      forceFinale,
      isHome,
      effectsOff,
      setEffectsOff,
    };
  }, [current, pathname, effectsOff, reduced, forceFinale, setEffectsOff]);

  const isNewYear = current?.active.id === "newYear";
  const celebrating = Boolean(current?.celebrating);
  const motion = !effectsOff && !reduced;
  const finale = useMemo<FinaleState>(
    () => ({ play: isNewYear && motion && (celebrating || forceFinale), force: isNewYear && forceFinale }),
    [isNewYear, motion, celebrating, forceFinale],
  );

  // New Year: switch to the celebration exactly at midnight (the 20 s check could be late).
  const waitingForMidnight = isNewYear && !celebrating;
  useEffect(() => {
    if (!waitingForMidnight) return;
    const ms = newYearTarget().at - Date.now();
    if (ms <= 0 || ms > 60_000) return;
    const t = setTimeout(() => setNow(Date.now()), ms + 30);
    return () => clearTimeout(t);
  }, [waitingForMidnight, now]);

  return (
    <Ctx.Provider value={value}>
      <FinaleCtx.Provider value={finale}>{children}</FinaleCtx.Provider>
    </Ctx.Provider>
  );
}
