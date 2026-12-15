"use client";

import { useEffect, useRef, useState } from "react";
import { placeText } from "@/lib/places";
import type { ItineraryStep } from "@/content/types";
import type { RouteMapGeometry } from "@/lib/geo/route-map";
import { dayRange, pad2 } from "@/lib/site";
import { onScroll } from "@/lib/motion/core";
import { useMedia } from "@/lib/motion/useMedia";
import { RouteMap } from "./RouteMap";

/**
 * Day-by-day timeline synced with the route map: scrolling a day into the
 * middle of the screen (or clicking it) drives the van to that stop. The map
 * stays pinned on every screen size (compact at the top on phones).
 */
export function Itinerary({
  steps,
  geo,
  code,
  totalDays,
  mapLabel,
}: {
  steps: ItineraryStep[];
  geo: RouteMapGeometry;
  code: string;
  totalDays: number;
  mapLabel: string;
}) {
  const [step, setStep] = useState(1);
  const listRef = useRef<HTMLOListElement>(null);

  // Phones: the map sticks at the top of the screen, so the "reading line" that
  // picks the active day sits lower — just below the map.
  const stacked = useMedia("(max-width: 720px)");

  useEffect(() => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-step]") ?? []);
    // Active day = the last one whose top has crossed the reading line (robust to fast flings).
    let last = 0;
    return onScroll(() => {
      const line = window.innerHeight * (stacked ? 0.66 : 0.5);
      let n = 1;
      items.forEach((el) => el.getBoundingClientRect().top <= line && (n = Number(el.dataset.step)));
      if (n !== last) setStep((last = n));
    });
  }, [stacked]);

  const active = steps[step - 1];

  return (
    <div className="flex flex-wrap items-start gap-8">
      <div className="sticky top-[84px] z-[3] box-border flex-[1_1_280px] overflow-hidden rounded-[28px] bg-mist p-3 max-[720px]:shadow-[0_18px_30px_-12px_rgba(23,53,45,.35)] min-[721px]:top-24 max-[720px]:[&_svg]:mx-auto max-[720px]:[&_svg]:h-[clamp(220px,36svh,380px)] max-[720px]:[&_svg]:w-auto">
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1.5 px-2.5 pt-2 font-mono text-[10px] font-medium leading-none tracking-[.18em] text-teal [&>span]:whitespace-nowrap">
          <span>SRI LANKA · ROUTE {code}</span>
          <span aria-live="polite">
            DAY {active ? dayRange(active.days) : "01"} / {pad2(totalDays)}
          </span>
        </div>
        <RouteMap geo={geo} step={step} label={mapLabel} />
      </div>
      <ol ref={listRef} className="relative m-0 flex min-w-0 flex-[1.2_1_320px] list-none flex-col p-0">
        {steps.map((d, i) => {
          const n = i + 1;
          const on = n === step;
          const past = n < step;
          const last = i === steps.length - 1;
          return (
            <li key={n} data-step={n} className="relative pb-7 pl-11">
              {!last && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[13px] top-[30px] border-l-2 border-dashed transition-colors"
                  style={{ borderColor: past ? "#1F6F78" : "rgba(23,53,45,.2)" }}
                />
              )}
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full font-mono text-[10px] font-semibold leading-none transition-all duration-400"
                style={{
                  background: on ? "#F2A541" : past ? "#17352D" : "#E9EFD9",
                  color: on ? "#17352D" : past ? "#F7F7F2" : "#4A5E55",
                }}
              >
                {n}
              </span>
              <button
                type="button"
                onClick={() => setStep(n)}
                aria-current={on ? "step" : undefined}
                className="flex w-full flex-col gap-2.5 rounded-[20px] border px-[22px] py-5 text-left text-forest transition-all duration-[450ms] ease-out-expo"
                style={{
                  background: on ? "#FDFDF9" : "transparent",
                  borderColor: on ? "rgba(23,53,45,.14)" : "transparent",
                  boxShadow: on ? "0 20px 40px rgba(23,53,45,.1)" : "none",
                }}
              >
                <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-teal">
                  DAY {dayRange(d.days)} · {placeText(d.code).toUpperCase()}
                </span>
                <h3 className="m-0 font-serif text-[26px] font-normal leading-[1.1]">{d.title}</h3>
                <span className="text-[15px] leading-[1.6] text-muted">{d.summary}</span>
                {on && d.details.length > 0 && (
                  <ul className="mt-1 flex list-none flex-wrap gap-1.5 p-0">
                    {d.details.map((x) => (
                      <li key={x} className="rounded-full bg-sage px-3 py-1.5 text-[12.5px] font-semibold text-forest">
                        {x}
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
