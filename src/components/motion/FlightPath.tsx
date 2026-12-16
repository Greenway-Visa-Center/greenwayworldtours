"use client";

import { useEffect, useRef } from "react";
import { onScroll, reducedMotion } from "@/lib/motion/core";
import { useFestival } from "@/components/festive/FestivalProvider";
import { Sleigh } from "@/components/festive/art";
import { newYearTarget } from "@/lib/festivals";

const MAX_SPARKLES = 40;

/**
 * The dashed flight line that draws itself down the home page as you scroll,
 * with a plane riding the tip. It weaves between sections marked [data-fp].
 * Mount it as a direct child of the container it should span.
 */
export function FlightPath() {
  const svgRef = useRef<SVGSVGElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const f = useFestival();
  // Festival extras: Santa's sleigh instead of the plane (Christmas) and a sparkle trail.
  const sleigh = Boolean(f && f.id === "christmas" && f.motion);
  // New Year: a gold plane towing a "HAPPY <year>" banner (wide screens) with a gold sparkle trail.
  const banner = Boolean(f && f.id === "newYear" && f.motion);
  const trail = sleigh ? "christmas" : banner ? "newYear" : null;

  useEffect(() => {
    const svg = svgRef.current;
    const plane = planeRef.current;
    const container = svg?.parentElement;
    if (!svg || !plane || !container) return;
    const base = svg.querySelector<SVGPathElement>("[data-base]")!;
    const prog = svg.querySelector<SVGPathElement>("[data-prog]")!;
    const mpath = svg.querySelector<SVGPathElement>("[data-mask]")!;
    const mask = svg.querySelector<SVGMaskElement>("mask")!;
    const RM = reducedMotion();
    let total = 0;
    let lut: [number, number][] = [];
    let cTop = 0;
    let facing = 1;
    let last: { x: number; y: number } | null = null;
    let live = 0;
    const sparkle = (x: number, y: number) => {
      if (!trail || live >= MAX_SPARKLES) return;
      const el = document.createElement("span");
      el.className = "gw-sparkle";
      const gold = trail === "newYear" || Math.random() < 0.45;
      el.style.color = gold ? "#F2C14E" : "#FFFFFF";
      el.style.filter = `drop-shadow(0 0 4px ${gold ? "rgba(242,193,78,.9)" : "rgba(255,255,255,.9)"})`;
      container.appendChild(el);
      live++;
      const jx = (Math.random() - 0.5) * 18;
      const jy = (Math.random() - 0.5) * 18;
      const sc = 0.6 + Math.random() * 0.8;
      const anim = el.animate(
        [
          { transform: `translate(${x}px,${y}px) scale(${sc}) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x + jx}px,${y + jy + 14}px) scale(0) rotate(160deg)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.3,1)" },
      );
      anim.onfinish = anim.oncancel = () => {
        el.remove();
        live--;
      };
    };

    const update = () => {
      if (!total) return;
      if (RM) {
        mpath.setAttribute("stroke-dashoffset", "0");
        plane.style.display = "none";
        return;
      }
      const ty = window.scrollY - cTop + window.innerHeight * 0.62;
      let L = 0;
      for (let i = 0; i < lut.length; i++) {
        if (lut[i][1] > ty) break;
        L = lut[i][0];
      }
      mpath.setAttribute("stroke-dashoffset", String(total - L));
      const p = prog.getPointAtLength(L);
      const q = prog.getPointAtLength(Math.min(total, L + 3));
      plane.style.opacity = L < 2 ? "0" : "1";
      if (sleigh) {
        // The sleigh stays upright: it faces the way it is flying and tilts up to 35°.
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        if (Math.abs(dx) > 0.4) facing = dx > 0 ? 1 : -1;
        const tilt = Math.max(-35, Math.min(35, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI));
        plane.style.transform = `translate(${p.x}px,${p.y}px) rotate(${(tilt * facing).toFixed(1)}deg) scaleX(${facing})`;
      } else {
        const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
        plane.style.transform = `translate(${p.x}px,${p.y}px) rotate(${a.toFixed(1)}deg)`;
      }
      if (trail && L >= 2) {
        if (last && Math.hypot(p.x - last.x, p.y - last.y) > 14) sparkle(p.x, p.y);
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 14) last = { x: p.x, y: p.y };
      }
    };

    const build = () => {
      const W = container.clientWidth;
      const H = container.scrollHeight;
      cTop = container.getBoundingClientRect().top + window.scrollY;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.style.height = `${H}px`;
      for (const [k, v] of Object.entries({ x: 0, y: 0, width: W, height: H })) mask.setAttribute(k, String(v));
      const secs = Array.from(container.querySelectorAll<HTMLElement>("[data-fp]"));
      if (secs.length < 2) return;
      // Phones: hug the screen edge with a smaller plane so it never sits on text
      // (page padding is 20px; a 24px plane centred at 6px stays inside it).
      const small = W < 760;
      const m = small ? 6 : Math.max(26, W * 0.028);
      const size = small ? 24 : 38;
      const w = sleigh ? (small ? 44 : 74) : size;
      const h = sleigh ? (small ? 22 : 36) : size;
      // On phones the sleigh rides with its centre near the edge, so nudge it inward to stay on screen.
      const shift = sleigh && small ? 10 : 0;
      Object.assign(plane.style, { width: `${w}px`, height: `${h}px`, margin: `-${h / 2}px 0 0 -${w / 2 - shift}px`, fontSize: small ? "15px" : "22px" });
      const y = (s: HTMLElement) => s.getBoundingClientRect().top + window.scrollY - cTop;
      const h0 = secs[0];
      let cx = W * 0.5;
      let cy = y(h0) + h0.offsetHeight - 40;
      let d = `M ${cx} ${cy}`;
      secs.slice(1).forEach((s, i) => {
        const top = y(s);
        const bot = top + s.offsetHeight;
        const x = i % 2 ? W - m : m;
        const end = Math.max(top + 160, bot - 200);
        d += ` C ${cx} ${cy + 170}, ${x} ${top - 60}, ${x} ${top + 140} L ${x} ${end}`;
        cx = x;
        cy = end;
      });
      [base, prog, mpath].forEach((p) => p.setAttribute("d", d));
      total = prog.getTotalLength();
      mpath.setAttribute("stroke-dasharray", `${total} ${total}`);
      lut = [];
      for (let i = 0; i <= 600; i++) {
        const L = (i / 600) * total;
        lut.push([L, prog.getPointAtLength(L).y]);
      }
      update();
    };

    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(build, 120);
    });
    ro.observe(container);
    const off = onScroll(update);
    const first = setTimeout(build, 300);
    return () => {
      ro.disconnect();
      off();
      clearTimeout(t);
      clearTimeout(first);
      container.querySelectorAll(".gw-sparkle").forEach((el) => el.remove());
    };
  }, [sleigh, trail]);

  return (
    <>
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[6] w-full overflow-visible max-[759px]:opacity-60"
      >
        <defs>
          <mask id="gw-fp-mask" maskUnits="userSpaceOnUse">
            <path data-mask fill="none" stroke="#fff" strokeWidth={10} />
          </mask>
        </defs>
        <path data-base fill="none" stroke="#86A94B" strokeWidth={1.5} strokeDasharray="2 9" opacity={0.35} strokeLinecap="round" />
        <path data-prog fill="none" stroke="#86A94B" strokeWidth={2} strokeDasharray="7 8" strokeLinecap="round" mask="url(#gw-fp-mask)" />
      </svg>
      <div
        ref={planeRef}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-[7] -ml-[19px] -mt-[19px] grid h-[38px] w-[38px] place-items-center rounded-full opacity-0 ${
          sleigh
            ? "bg-[#C42B2B] text-ivory shadow-[0_0_0_4px_rgba(242,193,78,.35),0_8px_24px_rgba(11,26,21,.3)]"
            : banner
              ? "icon bg-[linear-gradient(135deg,#FFE9A8,#F2C14E_55%,#C9962F)] text-[22px] text-night shadow-[0_0_0_6px_rgba(242,193,78,.22),0_0_22px_rgba(242,193,78,.55),0_8px_24px_rgba(11,26,21,.3)]"
              : "icon bg-lime text-[22px] text-forest shadow-[0_0_0_6px_rgba(183,223,98,.18),0_8px_24px_rgba(11,26,21,.3)]"
        }`}
      >
        {sleigh ? <Sleigh className="h-[72%] w-[78%]" /> : "flight"}
        {banner && (
          // In the plane's own frame the nose points up, so "behind" is below: the banner trails after it.
          <span className="absolute left-1/2 top-full flex -translate-x-1/2 flex-col items-center max-[759px]:hidden">
            <span className="h-[18px] w-px bg-[linear-gradient(#F2C14E,rgba(242,193,78,.4))]" />
            <span
              className="gw-banner rounded-[3px] border border-[#D9A441] bg-[linear-gradient(90deg,#FFF6DC,#FFFFFF_45%,#F7E7B8)] px-[4px] py-2.5 text-[10px] font-bold leading-none tracking-[.28em] text-forest shadow-[0_6px_16px_rgba(11,26,21,.25)] [writing-mode:vertical-rl]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {/* turned so it reads top to bottom while the plane flies down the page */}
              <span className="block rotate-180">HAPPY {newYearTarget().year} ✦</span>
            </span>
          </span>
        )}
      </div>
    </>
  );
}
