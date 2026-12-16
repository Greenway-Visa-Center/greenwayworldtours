"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageRef } from "@/content/types";
import { clamp, onScroll, reducedMotion } from "@/lib/motion/core";
import { useMedia } from "@/lib/motion/useMedia";
import { pad2 } from "@/lib/site";
import { Words } from "@/components/motion/Words";
import { BackgroundVideo } from "@/components/ui/BackgroundVideo";
import { Photo } from "@/components/ui/Photo";
import { Cta } from "@/components/ui/Cta";
import { QuickSearch } from "./QuickSearch";
import { FestiveHeroSky, FestiveWindowFrost, FestiveWindowSnow } from "@/components/festive/FestiveSlots";

/**
 * "Window seat" hero.
 *
 * Split layout: headline + actions on the left, a large aircraft window on the
 * right (phones: stacked). Through the window: aerial views of Sri Lanka
 * (cross-fading photos, or public/videos/hero.mp4 when added). A window shade
 * slides up on load. Scrolling expands the window until it fills the screen,
 * as if flying through it, then fades to night for the globe section below.
 *
 * Reduced motion / no JS: a normal static hero with the window open.
 */
const EXPAND_VH = 110; // extra scroll distance while the scene is pinned

/** Aircraft-window corner radii as a fraction of width / height (aspect 3:4 → circular corners). */
const RX = 0.42;
const RY = 0.315;

/** Cabin-wall frame drawn around the window (box-shadow rings follow the radius). */
const FRAME =
  "inset 0 0 0 1.5px rgba(11,26,21,.55), inset 0 14px 30px rgba(11,26,21,.45), inset 0 -6px 16px rgba(11,26,21,.25), " +
  "0 0 0 5px #b9c4af, 0 0 0 7px #d7dece, 0 0 0 26px #eef1e8, 0 0 0 27px rgba(11,26,21,.25), 0 40px 90px rgba(0,0,0,.55)";

export function WindowHero({ shots }: { shots: ImageRef[] }) {
  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const landRef = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(0);
  // Server render = static window (works without JS); motion takes over after hydration.
  const motion = useMedia("(prefers-reduced-motion: no-preference)", false);

  // Cross-fade the view every few seconds.
  useEffect(() => {
    if (shots.length < 2 || reducedMotion()) return;
    const t = setInterval(() => setShot((s) => (s + 1) % shots.length), 5000);
    return () => clearInterval(t);
  }, [shots.length]);

  // Scroll-driven expansion.
  useEffect(() => {
    if (!motion) return;
    const outer = outerRef.current!;
    const sticky = stickyRef.current!;
    const win = windowRef.current!;
    const media = mediaRef.current!;
    const bezel = bezelRef.current!;
    let rect = { x: 0, y: 0, w: 0, h: 0, vw: 0, vh: 0 };

    const measure = () => {
      const s = sticky.getBoundingClientRect();
      const w = win.getBoundingClientRect();
      rect = { x: w.left - s.left, y: w.top - s.top, w: w.width, h: w.height, vw: s.width, vh: s.height };
      update();
    };

    const update = () => {
      const r = outer.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      const p = range > 0 ? clamp(-r.top / range) : 0;
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in-out
      const { x, y, w, h, vw, vh } = rect;
      const inv = 1 - e;
      const rx = w * RX * inv;
      const ry = h * RY * inv;
      media.style.clipPath = `inset(${(y * inv).toFixed(1)}px ${((vw - x - w) * inv).toFixed(1)}px ${((vh - y - h) * inv).toFixed(1)}px ${(x * inv).toFixed(1)}px round ${rx.toFixed(1)}px / ${ry.toFixed(1)}px)`;
      // The frame grows with the window, then fades.
      Object.assign(bezel.style, {
        left: `${x * inv}px`,
        top: `${y * inv}px`,
        width: `${w + (vw - w) * e}px`,
        height: `${h + (vh - h) * e}px`,
        borderRadius: `${rx}px / ${ry}px`,
        opacity: String(clamp(1 - p * 3)),
      });
      // Text column: slides left (desktop) or rises (stacked), and fades.
      const split = vw >= 1024;
      const fade = clamp(1 - p * (split ? 2.6 : 4));
      const text = textRef.current;
      if (text) {
        // Stacked layout: the column is display:contents, so move its children
        // (those above the window rise, those below it drop).
        const style = { opacity: String(fade), pointerEvents: p > 0.2 ? "none" : "" };
        const reset = { translate: "", opacity: "", pointerEvents: "" };
        if (split) {
          Object.assign(text.style, style, { translate: `${-vw * 0.25 * e}px 0` });
          for (const c of text.children) Object.assign((c as HTMLElement).style, reset);
        } else {
          Object.assign(text.style, reset);
          for (const c of text.children) {
            const dir = Number(getComputedStyle(c).order) > 3 ? 1 : -1;
            Object.assign((c as HTMLElement).style, style, { translate: `0 ${dir * vh * 0.3 * e}px` });
          }
        }
      }
      if (searchRef.current) {
        Object.assign(searchRef.current.style, {
          translate: `0 ${vh * 0.2 * e}px`,
          opacity: String(clamp(1 - p * 4)),
          pointerEvents: p > 0.15 ? "none" : "",
        });
      }
      if (captionRef.current) captionRef.current.style.opacity = String(clamp(1 - p * 5));
      if (landRef.current) landRef.current.style.opacity = String(clamp((p - 0.55) * 5) * clamp((1 - p) * 8));
      if (nightRef.current) nightRef.current.style.opacity = String(clamp((p - 0.8) * 5));
    };

    const ro = new ResizeObserver(measure);
    ro.observe(sticky);
    ro.observe(win);
    document.fonts?.ready.then(measure).catch(() => {});
    const off = onScroll(update);
    measure();
    return () => {
      ro.disconnect();
      off();
      media.style.clipPath = "";
    };
  }, [motion]);

  const view = (
    <>
      {shots.map((g, i) => (
        <div
          key={g.slot}
          aria-hidden={i !== shot}
          className="absolute inset-0 transition-[opacity,transform] duration-[1600ms,8000ms] ease-out-expo"
          style={{ opacity: i === shot ? 1 : 0, transform: i === shot ? "scale(1)" : "scale(1.1)" }}
        >
          <Photo image={g} tone="light" showTag={false} sizes="(orientation: portrait) 134vh, 100vw" priority={i === 0} />
        </div>
      ))}
      <BackgroundVideo slot="hero" />
    </>
  );

  // Glass glare + inner shadow, drawn over the view inside the window.
  const glass = (
    <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(125deg,rgba(255,255,255,.22)_0%,rgba(255,255,255,.06)_28%,transparent_42%,transparent_70%,rgba(255,255,255,.08)_86%,transparent_100%)]" />
  );

  return (
    <section
      ref={outerRef}
      data-fp
      aria-labelledby="hero-title"
      className="relative bg-night text-ivory"
      style={motion ? { height: `calc(100svh + ${EXPAND_VH}vh)` } : undefined}
    >
      <div
        ref={stickyRef}
        className={`${motion ? "sticky top-0 h-svh" : "relative min-h-svh"} overflow-hidden bg-[radial-gradient(70%_80%_at_72%_45%,#21493A_0%,#122C23_48%,#0B1A15_100%)]`}
      >
        <div aria-hidden="true" className="stars absolute inset-0 opacity-[.18]" />
        <FestiveHeroSky />

        {/* The view: full-screen layer clipped to the window shape (JS). */}
        {motion && (
          <div ref={mediaRef} aria-hidden="true" className="absolute inset-0 z-[1] [clip-path:inset(50%_round_0)]">
            {view}
            <FestiveWindowSnow />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,21,.25)_0%,rgba(11,26,21,0)_30%,rgba(11,26,21,0)_60%,rgba(11,26,21,.5)_100%)]" />
            <div ref={nightRef} className="absolute inset-0 bg-night opacity-0" />
          </div>
        )}
        {motion && (
          <div ref={bezelRef} aria-hidden="true" className="pointer-events-none absolute z-[2]" style={{ boxShadow: FRAME }}>
            {glass}
            <FestiveWindowFrost />
          </div>
        )}

        <div className="relative z-[3] mx-auto flex h-full max-w-[1360px] flex-col justify-center gap-[clamp(18px,3.2vh,40px)] px-[clamp(20px,4vw,56px)] pb-[clamp(20px,3vh,32px)] pt-[clamp(100px,12vh,116px)]">
          <div className="grid grid-cols-1 items-center justify-items-center gap-[clamp(14px,2.4vh,24px)] min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:gap-[clamp(40px,6vw,110px)]">
            {/* Text column */}
            <div ref={textRef} className="contents text-center min-[1024px]:flex min-[1024px]:flex-col min-[1024px]:items-start min-[1024px]:gap-[clamp(16px,2.8vh,28px)] min-[1024px]:justify-self-stretch min-[1024px]:text-left">
              <div className="order-1 flex items-center gap-3 font-mono text-[11px] font-medium uppercase leading-tight tracking-[.22em] text-lime min-[640px]:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber shadow-[0_0_0_5px_rgba(242,165,65,.22)]" />
                Now boarding · Seat 12A · CMB
              </div>
              <h1
                id="hero-title"
                data-wordin
                className="order-2 m-0 text-center font-serif min-[1024px]:text-left text-[clamp(46px,7.4vw,124px)] font-normal leading-[.92] tracking-[-.03em] min-[1024px]:text-[clamp(64px,7.4vw,132px)]"
              >
                <span className="block whitespace-nowrap">
                  <Words mode="in" parts={[{ text: "Travel beyond" }]} />
                </span>
                <span className="block whitespace-nowrap">
                  <Words mode="in" parts={[{ text: "the " }, { text: "ordinary.", em: true }]} />
                </span>
              </h1>
              <p className="order-4 m-0 max-w-[440px] text-[clamp(15px,1.15vw,18px)] leading-[1.6] text-ivory/75 max-[639px]:text-sm max-[1023px]:[@media(max-height:760px)]:hidden">
                Take the window seat. Journeys across Sri Lanka and beyond, designed around the way you want to travel.
              </p>
              <div className="order-5 flex flex-wrap justify-center gap-3 min-[1024px]:justify-start">
                <Cta href="/tours" route="CMB → ALL TOURS" size="md">
                  Explore Tours
                </Cta>
                <Cta href="/plan-your-trip" route="CMB → YOUR TRIP" variant="outline-light" glyph={false} size="md">
                  Plan Your Journey
                </Cta>
              </div>
            </div>

            {/* The window. Its box is measured to place the expanding view. */}
            <div className="order-3 my-[clamp(12px,2.4vh,30px)] flex flex-col items-center gap-[clamp(14px,2.4vh,22px)] min-[1024px]:my-0">
              <div
                ref={windowRef}
                aria-hidden="true"
                className="relative aspect-[3/4] h-[clamp(210px,36svh,420px)] rounded-[42%/31.5%] min-[1024px]:h-[clamp(300px,calc(100svh-420px),620px)] min-[1280px]:h-[clamp(340px,calc(100svh-340px),620px)] min-[1024px]:mr-[27px]"
              >
                {!motion && (
                  <span className="absolute inset-0 overflow-hidden rounded-[inherit]" style={{ boxShadow: FRAME }}>
                    {view}
                    {glass}
                    <FestiveWindowFrost />
                  </span>
                )}
                {/* Window shade: slides up on load (pure CSS, waits for the intro). */}
                {motion && (
                  <span className="absolute inset-0 z-[4] block overflow-hidden rounded-[inherit]">
                    <span className="gw-shade absolute inset-0 block" />
                  </span>
                )}
              </div>
              <div
                ref={captionRef}
                aria-live="off"
                className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase leading-none tracking-[.18em] text-ivory/70 max-[1023px]:hidden min-[1024px]:mr-[27px] min-[1024px]:mt-[27px]"
              >
                <span className="text-lime">
                  {pad2(shot + 1)} / {pad2(shots.length)}
                </span>
                <span className="h-px w-8 bg-ivory/30" />
                <span className="max-w-[260px] truncate">{shots[shot]?.label}</span>
              </div>
            </div>
          </div>

          <div ref={searchRef} className="hidden w-full min-[1024px]:block min-[1024px]:[@media(max-height:700px)]:hidden [&>form]:mt-0">
            <QuickSearch />
          </div>
        </div>

        {/* "Now landing" caption once the window fills the screen. */}
        {motion && (
          <div ref={landRef} aria-hidden="true" className="pointer-events-none absolute bottom-[clamp(24px,5vh,48px)] left-[clamp(20px,4vw,56px)] z-[3] flex flex-col gap-2 opacity-0">
            <span className="font-mono text-xs font-medium tracking-[.24em] text-lime">NOW LANDING · SRI LANKA</span>
            <span className="font-serif text-[clamp(32px,4vw,56px)] leading-none">{shots[shot]?.label}</span>
            <span className="font-mono text-[11px] tracking-[.18em] text-ivory/70">06°55′N · 79°51′E</span>
          </div>
        )}
      </div>
    </section>
  );
}
