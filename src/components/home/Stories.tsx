"use client";

import { useEffect, useRef, useState } from "react";
import type { Testimonial } from "@/content/types";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";
import { Icon } from "@/components/ui/Icon";

/** "Postcards from our travellers" — stacked postcard carousel with swipe. */
export function Stories({ stories }: { stories: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const dragX = useRef<number | null>(null);
  useEffect(() => {
    const check = () => setNarrow(window.innerWidth < 700);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  const n = stories.length;
  const go = (i: number) => setIndex(((i % n) + n) % n);
  const hasSample = stories.some((s) => s.sample);
  if (!n) return null;

  return (
    <section
      id="stories"
      data-fp
      aria-labelledby="stories-title"
      className="relative scroll-mt-20 overflow-hidden px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
    >
      <div className="site-container flex flex-col gap-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-[22px]">
            <Eyebrow no="07">Travel stories</Eyebrow>
            <h2
              id="stories-title"
              data-reveal
              className="m-0 font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
            >
              Postcards from{" "}
              <em className="italic text-teal">our travellers.</em>
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            {(
              [
                ["arrow_back", "Previous story", -1],
                ["arrow_forward", "Next story", 1],
              ] as const
            ).map(([icon, label, d]) => (
              <button
                key={icon}
                type="button"
                onClick={() => go(index + d)}
                aria-label={label}
                className="grid h-[54px] w-[54px] place-items-center rounded-full border border-forest/25 text-forest transition-colors hover:bg-forest hover:text-ivory"
              >
                <Icon name={icon} className="text-[22px]" />
              </button>
            ))}
          </div>
        </div>

        <div
          data-cursor="Drag"
          role="region"
          aria-roledescription="carousel"
          aria-label="Traveller reviews"
          onPointerDown={(e) => {
            dragX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            const d = e.clientX - (dragX.current ?? e.clientX);
            dragX.current = null;
            if (Math.abs(d) > 50) go(index + (d < 0 ? 1 : -1));
          }}
          className="grid touch-pan-y justify-items-center pb-5 pt-3"
        >
          {stories.map((s, i) => {
            const o0 = (((i - index) % n) + n) % n;
            const o = o0 === 0 ? 0 : o0 === 1 ? 1 : o0 === n - 1 ? -1 : 2;
            const shift = narrow ? 8 : 18;
            return (
              <article
                key={s.name}
                aria-hidden={o !== 0}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                className="box-border flex w-[min(780px,100%)] flex-wrap gap-[clamp(16px,2.4vw,32px)] rounded-md bg-postcard p-[clamp(16px,2vw,26px)] shadow-[0_30px_60px_rgba(23,53,45,.16),0_2px_0_rgba(23,53,45,.05)] transition-[transform,opacity] duration-[900ms,600ms] ease-out-expo [grid-area:1/1]"
                style={{
                  transform:
                    o === 2
                      ? "translateX(0) scale(.8)"
                      : `translateX(${o * shift}%) translateY(${o ? 18 : 0}px) rotate(${o * 5 - 1.2}deg) scale(${o ? 0.9 : 1})`,
                  opacity: o === 0 ? 1 : o === 2 ? 0 : 0.5,
                  zIndex: o === 0 ? 3 : o === 2 ? 1 : 2,
                  pointerEvents: o === 0 ? "auto" : "none",
                }}
              >
                <div className="relative min-h-[260px] flex-[1_1_220px] overflow-hidden rounded-[3px]">
                  <Photo
                    image={s.image}
                    sizes="(max-width: 700px) 100vw, 320px"
                    tagClassName="left-3 bottom-3"
                  />
                </div>
                <div className="relative flex min-w-0 flex-[1.4_1_300px] flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[10px] font-medium leading-normal tracking-[.2em] text-muted">
                      POSTCARD · {s.tour}
                    </span>
                    <div
                      aria-hidden="true"
                      className="relative flex h-[78px] w-[66px] shrink-0 flex-col items-center justify-center gap-0.5 rounded border-2 border-dashed border-forest/35 text-teal"
                    >
                      <Icon name="flight" className="text-2xl" />
                      <span className="font-mono text-[10px] font-semibold leading-none">
                        {s.countryCode}
                      </span>
                      <span className="absolute -left-[46px] top-7 grid h-[76px] w-[76px] -rotate-[14deg] place-items-center rounded-full border-[1.5px] border-rust/55 text-center font-mono text-[8.5px] font-semibold leading-[1.3] tracking-[.12em] text-rust/80">
                        CMB
                        <br />
                        {s.date}
                      </span>
                    </div>
                  </div>
                  <span
                    role="img"
                    aria-label={`${s.rating} out of 5 stars`}
                    className="text-base tracking-[3px] text-star"
                  >
                    {"★".repeat(s.rating)}
                  </span>
                  <blockquote className="m-0 font-hand text-[clamp(24px,2.3vw,32px)] font-medium leading-[1.18] text-forest text-pretty">
                    “{s.quote}”
                  </blockquote>
                  <div className="mt-auto flex flex-col gap-2">
                    <span className="border-b border-forest/18 pb-2 font-bold">
                      {s.name}
                    </span>
                    <span className="border-b border-forest/18 pb-2 font-mono text-xs font-medium leading-none tracking-[.12em] text-muted">
                      {s.country}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="flex justify-center gap-2">
          {stories.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => go(i)}
              aria-label={`Story ${i + 1}`}
              aria-current={i === index}
              className="h-2 rounded-lg border-0 p-0 transition-all duration-400"
              style={{
                width: i === index ? 28 : 8,
                background: i === index ? "#17352D" : "rgba(23,53,45,.25)",
              }}
            />
          ))}
        </div>
        {/* {hasSample && (
          <span className="text-center font-mono text-[11px] font-medium leading-none tracking-[.12em] text-muted">
            Sample stories — replace with verified reviews.
          </span>
        )} */}
      </div>
    </section>
  );
}
