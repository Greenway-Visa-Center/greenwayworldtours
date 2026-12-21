import type { Stat } from "@/content/types";
import { SplitFlap } from "@/components/motion/SplitFlap";
import { FestiveBoardRow } from "@/components/festive/FestiveSlots";

const STATUS_BG: Record<Stat["status"], string> = {
  "ON TIME": "bg-lime",
  BOARDING: "bg-amber",
  LANDED: "bg-lime",
};

/** Departures-board statistics with split-flap counters. */
export function StatsBoard({ stats }: { stats: Stat[] }) {
  const hasSample = stats.some((s) => s.sample);
  const cols =
    "grid grid-cols-[minmax(0,1fr)_auto] gap-3 min-[640px]:grid-cols-[minmax(64px,110px)_minmax(0,1fr)_auto] min-[640px]:gap-4";
  return (
    <section
      data-fp
      aria-labelledby="stats-title"
      className="relative bg-night px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-ivory"
    >
      <div className="site-container flex flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-[22px]">
            <div
              data-reveal
              className="flex items-center gap-3.5 font-mono text-xs font-medium uppercase leading-none tracking-[.22em] text-ivory/75"
            >
              <span className="text-lime">06</span>
              <span
                aria-hidden="true"
                className="h-px w-10 bg-current opacity-50"
              />
              Departures board
            </div>
            <h2
              id="stats-title"
              data-reveal
              className="m-0 font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
            >
              Greenway, <em className="italic text-lime">by the numbers.</em>
            </h2>
          </div>
          <span className="font-mono text-xs font-medium leading-[1.6] tracking-[.18em] text-ivory/70 min-[640px]:text-right">
            TERMINAL 1 · BANDARANAIKE INTL
            <br />
            <span className="text-amber">● ALL FLIGHTS ON SCHEDULE</span>
          </span>
        </div>
        <div className="flex flex-col rounded-3xl border border-ivory/8 bg-board p-[clamp(16px,2.4vw,32px)]">
          <div
            className={`${cols} border-b border-ivory/10 px-1 pb-3.5 font-mono text-[10px] font-medium leading-none tracking-[.22em] text-ivory/60`}
            aria-hidden="true"
          >
            <span className="max-[639px]:hidden">FLIGHT</span>
            <span>DESTINATION</span>
            <span className="text-right">COUNT</span>
          </div>
          <FestiveBoardRow cols={cols} />
          <dl className="m-0">
            {stats.map((s) => (
              <div
                key={s.flight}
                className={`${cols} items-center border-b border-ivory/7 px-1 py-[18px]`}
              >
                <span
                  aria-hidden="true"
                  className="font-mono text-[clamp(12px,1.1vw,15px)] font-medium leading-none tracking-[.06em] text-lime max-[639px]:hidden"
                >
                  {s.flight}
                </span>
                <dt className="flex min-w-0 flex-col gap-2">
                  <span
                    aria-hidden="true"
                    className="font-mono text-[11px] font-medium leading-none tracking-[.06em] text-lime min-[640px]:hidden"
                  >
                    {s.flight}
                  </span>
                  <span className="font-mono text-[clamp(14px,1.6vw,22px)] font-semibold uppercase leading-[1.15] tracking-[.06em] [overflow-wrap:anywhere] min-[640px]:tracking-[.08em]">
                    {s.label}
                    {s.sample && <span className="text-amber">*</span>}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`self-start rounded px-2 py-1 font-mono text-[10px] font-semibold leading-none tracking-[.18em] text-night ${STATUS_BG[s.status]}`}
                  >
                    {s.status}
                  </span>
                </dt>
                <dd className="m-0">
                  <SplitFlap
                    value={s.value}
                    className="font-mono text-[clamp(24px,4.4vw,60px)] font-semibold leading-none text-ivory"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {/* {hasSample && (
          <span className="font-mono text-[11px] font-medium leading-none tracking-[.12em] text-ivory/60">
            * Placeholder figures — swap in confirmed numbers before launch.
          </span>
        )} */}
      </div>
    </section>
  );
}
