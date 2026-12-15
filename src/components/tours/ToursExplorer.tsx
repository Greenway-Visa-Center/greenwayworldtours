"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { REGIONS, TOUR_CATEGORIES, type Region, type Tour } from "@/content/types";
import { tripLength } from "@/lib/site";
import { JourneyPassCard } from "./JourneyPassCard";
import { LENGTHS, chipClass, matchesLength, type CategoryFilter, type LengthFilter } from "./filters";
import { Icon } from "@/components/ui/Icon";

const SORTS = ["Popular", "Shortest first", "Longest first"] as const;
type Sort = (typeof SORTS)[number];
type RegionFilter = "All regions" | Region;

export interface ToursExplorerProps {
  tours: Tour[];
  initialCategory?: CategoryFilter;
  initialRegion?: RegionFilter;
}

/** Filterable, sortable tour list with "Passes" (journey pass cards) and "Board" (departures table) views. */
export function ToursExplorer({ tours, initialCategory = "All", initialRegion = "All regions" }: ToursExplorerProps) {
  const [cat, setCat] = useState<CategoryFilter>(initialCategory);
  const [len, setLen] = useState<LengthFilter>("Any length");
  const [region, setRegion] = useState<RegionFilter>(initialRegion);
  const [sort, setSort] = useState<Sort>("Popular");
  const [view, setView] = useState<"passes" | "board">("passes");

  const list = useMemo(() => {
    const out = tours.filter(
      (t) => (cat === "All" || t.category === cat) && matchesLength(t, len) && (region === "All regions" || t.regions.includes(region)),
    );
    return out.sort((a, b) => (sort === "Shortest first" ? a.days - b.days : sort === "Longest first" ? b.days - a.days : a.popularity - b.popularity));
  }, [tours, cat, len, region, sort]);

  const reset = () => {
    setCat("All");
    setLen("Any length");
    setRegion("All regions");
  };

  const select = <T extends string>(label: string, value: T, options: readonly T[], onChange: (v: T) => void) => (
    // Phones: stacked tile (small label over the value); the select fills the whole
    // tile so any tap on it opens the picker. Tablet+: inline pill.
    <label className="relative block h-12 min-w-0 overflow-hidden rounded-2xl border border-forest/18 bg-paper min-[768px]:flex min-[768px]:h-10 min-[768px]:shrink-0 min-[768px]:items-center min-[768px]:gap-2 min-[768px]:rounded-full min-[768px]:pl-3.5 min-[768px]:pr-1.5">
      <span className="pointer-events-none absolute left-3 top-2 font-mono text-[9.5px] font-medium leading-none tracking-[.18em] text-muted min-[768px]:static">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-full w-full min-w-0 cursor-pointer truncate border-0 bg-transparent pb-1 pl-2 pr-2 pt-[18px] text-[13px] font-bold leading-tight text-forest outline-none min-[768px]:w-auto min-[768px]:p-0 min-[768px]:pr-1"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <section aria-label="Filters" className="relative z-20 -mt-[34px] px-[clamp(12px,3vw,40px)] min-[768px]:sticky min-[768px]:top-[84px]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-stretch gap-2 rounded-3xl min-[768px]:flex-row min-[768px]:flex-wrap min-[768px]:items-center min-[768px]:gap-2.5 border border-forest/10 bg-paper/88 p-2.5 shadow-[0_16px_40px_rgba(23,53,45,.12)] backdrop-blur-[18px]">
          <div role="toolbar" aria-label="Category" className="no-scrollbar -mx-2.5 flex gap-1.5 overflow-x-auto px-2.5 max-[767px]:[mask-image:linear-gradient(90deg,#000_82%,transparent)] min-[768px]:mx-0 min-[768px]:flex-[1_1_420px] min-[768px]:flex-wrap min-[768px]:overflow-visible min-[768px]:px-0">
            {(["All", ...TOUR_CATEGORIES] as CategoryFilter[]).map((c) => (
              <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={`${chipClass(cat === c)} shrink-0 whitespace-nowrap px-4`}>
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5 min-[480px]:grid-cols-3 min-[768px]:flex min-[768px]:flex-wrap [&>*:last-child]:col-span-2 min-[480px]:[&>*:last-child]:col-span-1">
            {select("LENGTH", len, LENGTHS, setLen)}
            {select("REGION", region, ["All regions", ...REGIONS] as RegionFilter[], setRegion)}
            {select("SORT", sort, SORTS, setSort)}
          </div>
        </div>
      </section>

      <section aria-labelledby="results-title" className="px-[clamp(20px,4vw,56px)] pb-[clamp(80px,9vw,140px)] pt-10">
        <h2 id="results-title" className="sr-only">
          Tour results
        </h2>
        <div className="site-container flex flex-col gap-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span aria-live="polite" className="font-mono text-xs font-medium leading-none tracking-[.18em] text-muted">
              <span className="font-bold text-forest">
                {list.length} {list.length === 1 ? "JOURNEY" : "JOURNEYS"} FOUND
              </span>{" "}
              · SORTED BY {sort.toUpperCase()}
            </span>
            <div role="radiogroup" aria-label="View" className="flex gap-1 rounded-full bg-sage p-1">
              {(
                [
                  ["passes", "Passes", "confirmation_number"],
                  ["board", "Board", "table_rows"],
                ] as const
              ).map(([k, label, icon]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={view === k}
                  onClick={() => setView(k)}
                  className={`flex h-9 items-center gap-1.5 rounded-full border-0 px-3.5 text-[13px] font-bold ${view === k ? "bg-forest text-ivory" : "bg-transparent text-forest"}`}
                >
                  <Icon name={icon} className="text-lg" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {list.length === 0 && (
            <div className="flex flex-col items-center gap-[18px] rounded-[28px] border-[1.5px] border-dashed border-forest/25 bg-paper px-6 py-20 text-center">
              <div className="relative grid h-[120px] w-[120px] place-items-center rounded-full border-[1.5px] border-dashed border-teal/50">
                <Icon name="airport_shuttle" className="text-[44px] text-teal" />
                <span className="absolute -right-1.5 -top-2.5 rounded-md bg-amber px-2 py-[5px] font-mono text-[10px] font-semibold leading-none tracking-[.14em]">
                  CANCELLED
                </span>
              </div>
              <h3 className="m-0 font-serif text-[clamp(34px,3.4vw,48px)] font-normal leading-[1.05]">No journeys on this route yet.</h3>
              <p className="m-0 max-w-[44ch] leading-[1.6] text-muted">
                None of our signature tours match these filters — but we build tailor-made journeys every week.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button type="button" onClick={reset} className="h-[50px] rounded-full border border-forest bg-transparent px-[22px] font-bold">
                  Clear all filters
                </button>
                <Link href="/plan-your-trip" className="inline-flex h-[50px] items-center rounded-full bg-lime px-[22px] font-bold">
                  Chart a custom route
                </Link>
              </div>
            </div>
          )}

          {list.length > 0 && view === "passes" && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,600px),1fr))] gap-7">
              {list.map((t, i) => (
                <JourneyPassCard key={t.slug} tour={t} variant="list" priority={i < 2} />
              ))}
            </div>
          )}

          {list.length > 0 && view === "board" && (
            <div className="overflow-x-auto rounded-3xl bg-night p-[clamp(14px,2vw,28px)] text-ivory">
              {/* Phones: stacked departure rows (a 6-column table can't fit). */}
              <ul className="m-0 list-none p-0 min-[768px]:hidden">
                {list.map((t) => (
                  <li key={t.slug} className="border-b border-ivory/10 last:border-b-0">
                    <Link href={`/tours/${t.slug}`} className="flex flex-col gap-2 px-1 py-4 text-ivory active:bg-lime/8">
                      <span className="flex items-center justify-between gap-3 font-mono text-xs tracking-[.08em]">
                        <span className="whitespace-nowrap">
                          <span className="text-lime">{t.code}</span>
                          <span className="text-ivory/70">
                            {" "}
                            · {t.from.name} → {t.to.name}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-[5px] bg-lime px-2 py-1 text-[10px] max-[379px]:hidden font-bold tracking-[.14em] text-night">DEPARTING</span>
                      </span>
                      <span className="font-serif text-[22px] leading-[1.15]">{t.title}</span>
                      <span className="font-mono text-[11px] tracking-[.1em] text-ivory/60">
                        {tripLength(t.days, t.nights)} · {t.className}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <table className="w-full min-w-[720px] border-collapse text-left max-[767px]:hidden">
                <thead>
                  <tr className="font-mono text-[10px] font-medium tracking-[.2em] text-ivory/60">
                    {["CODE", "TOUR", "ROUTE", "DURATION", "CLASS", "STATUS"].map((h) => (
                      <th key={h} scope="col" className={`border-b border-ivory/12 px-2.5 pb-3.5 font-medium ${h === "STATUS" ? "text-right" : ""}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.slug} className="font-mono text-sm transition-colors hover:bg-lime/8">
                      <td className="border-b border-ivory/7 px-2.5 py-[18px] text-lime">{t.code}</td>
                      <td className="border-b border-ivory/7 px-2.5 py-[18px]">
                        <Link href={`/tours/${t.slug}`} data-route={`${t.from.name} → ${t.to.name}`} className="font-serif text-[22px] leading-[1.1] text-ivory hover:text-lime">
                          {t.title}
                        </Link>
                      </td>
                      <td className="border-b border-ivory/7 px-2.5 py-[18px]">
                        {t.from.name} → {t.to.name}
                      </td>
                      <td className="border-b border-ivory/7 px-2.5 py-[18px]">{tripLength(t.days, t.nights)}</td>
                      <td className="border-b border-ivory/7 px-2.5 py-[18px] text-xs text-ivory/80">{t.className}</td>
                      <td className="border-b border-ivory/7 px-2.5 py-[18px] text-right">
                        <span className="rounded-[5px] bg-lime px-2.5 py-1.5 text-[11px] font-bold tracking-[.14em] text-night">DEPARTING</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
