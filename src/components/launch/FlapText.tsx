"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/motion/core";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Airport split-flap text: when the value changes, every cell shuffles through
 * letters before settling (left to right), like a departures board updating.
 * `fromBlank` plays the shuffle on first appearance too.
 */
export function FlapText({ value, cells, fromBlank = false, className = "", cellClassName = "" }: { value: string; cells?: number; fromBlank?: boolean; className?: string; cellClassName?: string }) {
  const len = Math.max(cells ?? value.length, value.length);
  const target = value.toUpperCase().padEnd(len, " ");
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const [shown, setShown] = useState<string[]>(() => Array.from(fromBlank ? " ".repeat(len) : target));

  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (!fromBlank) return;
    }
    const chars = Array.from(target);
    if (reducedMotion()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no shuffle: show the new value at once
      setShown(chars);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    chars.forEach((ch, i) => {
      let n = 5 + Math.min(i, 14);
      const step = () => {
        const next = n <= 0 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        setShown((prev) => {
          const copy = [...prev];
          copy[i] = next;
          return copy;
        });
        ref.current?.children[i]?.firstElementChild?.animate([{ transform: "rotateX(85deg)", opacity: 0.35 }, { transform: "rotateX(0)", opacity: 1 }], { duration: 70, easing: "ease-out" });
        if (n-- > 0) timers.push(setTimeout(step, 55));
      };
      timers.push(setTimeout(step, i * 45));
    });
    return () => timers.forEach(clearTimeout);
  }, [target, fromBlank]);

  return (
    <span ref={ref} role="img" aria-label={value} className={`inline-flex gap-[.12em] ${className}`}>
      {shown.map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`relative inline-flex h-[1.3em] w-[.86em] items-center justify-center overflow-hidden rounded-[.18em] bg-board-cell shadow-[inset_0_-1px_0_rgba(255,255,255,.06),0_2px_0_rgba(0,0,0,.4)] [perspective:200px] ${cellClassName}`}
        >
          <span className="inline-block">{c === " " ? " " : c}</span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/55" />
        </span>
      ))}
    </span>
  );
}
