"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { endLaunchPreview } from "@/lib/launch-actions";
import type { LaunchPhase } from "@/lib/launch";
import { LaunchShow } from "./LaunchShow";

/*
 * Watches for the Launch button, around every public page.
 *
 *  - Holding page open in a browser: checks every 30 s; when staff press Launch it plays the
 *    opening show and swaps in the website, no reload needed.
 *  - Stage screen (the big screen at the opening ceremony, opened with ?stage=1): checks every
 *    1.5 s, hides the sign-up form and (until the launch) the mouse pointer, keeps the display awake, and also
 *    plays staff rehearsals. F toggles full screen. ?stage=0 ends stage mode.
 *  - ?rehearse=1 plays the show once in this browser only (nothing changes for anyone else).
 */

const STAGE_KEY = "gwt_stage";
type Show = "launch" | "rehearsal" | null;

export function LaunchStage({
  phase,
  rehearsal,
  holding,
  preview,
  openingDate,
  children,
}: {
  phase: LaunchPhase;
  rehearsal: string | null;
  /** This page is showing the holding page. */
  holding: boolean;
  /** Staff preview of the website while the holding page is on. */
  preview: boolean;
  openingDate: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [stage, setStage] = useState(false);
  const [show, setShow] = useState<Show>(null);
  const [online, setOnline] = useState(true);
  const seen = useRef({ phase, rehearsal });

  // Stage mode and local rehearsal come from the address bar.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    try {
      if (q.get("stage") === "1") sessionStorage.setItem(STAGE_KEY, "1");
      if (q.get("stage") === "0") sessionStorage.removeItem(STAGE_KEY);
      /* eslint-disable react-hooks/set-state-in-effect -- browser-only state, read after hydration */
      setStage(sessionStorage.getItem(STAGE_KEY) === "1");
    } catch {}
    if (q.get("rehearse") === "1") setShow("rehearsal");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // The holding page replaces the home page, so the first-visit intro must not wait for it.
  useEffect(() => {
    if (!holding) return;
    (window as unknown as { __gwReady?: boolean }).__gwReady = true;
    document.documentElement.classList.remove("gw-intro");
  }, [holding]);

  // Ask the server whether Launch has been pressed.
  const watching = phase === "holding" || stage;
  useEffect(() => {
    if (!watching) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      try {
        const res = await fetch("/api/launch", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const s = (await res.json()) as { phase: LaunchPhase; rehearsal: string | null };
        if (stop) return;
        setOnline(true);
        if (s.phase === "open" && seen.current.phase === "holding") {
          seen.current.phase = "open";
          setShow("launch");
        } else if (s.phase === "holding" && seen.current.phase === "open") {
          // Staff switched the holding page back on (e.g. after a test).
          seen.current.phase = "holding";
          router.refresh();
        }
        if (s.rehearsal && s.rehearsal !== seen.current.rehearsal) {
          seen.current.rehearsal = s.rehearsal;
          if (stage) setShow((cur) => cur ?? "rehearsal");
        }
      } catch {
        if (!stop) setOnline(false);
      }
      if (!stop) timer = setTimeout(check, stage ? 1500 : document.hidden ? 60_000 : 30_000);
    };
    timer = setTimeout(check, stage ? 300 : 30_000);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [watching, stage, router]);

  // Stage screen: no pointer, no sleep, F for full screen.
  useEffect(() => {
    if (!stage) return;
    const html = document.documentElement;
    html.classList.add("gw-stage");
    let lock: { release: () => Promise<void> } | null = null;
    const wake = async () => {
      try {
        const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
        if (wl && document.visibilityState === "visible") lock = await wl.request("screen");
      } catch {}
    };
    wake();
    const onVis = () => document.visibilityState === "visible" && wake();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "f" && e.key !== "F") return;
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select")) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else html.requestFullscreen?.().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("keydown", onKey);
    return () => {
      html.classList.remove("gw-stage");
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("keydown", onKey);
      lock?.release().catch(() => {});
    };
  }, [stage]);

  // Hide the pointer while the board or the show is up; after the launch the presenter can browse.
  const hidePointer = stage && (holding || show !== null);
  useEffect(() => {
    document.documentElement.classList.toggle("gw-stage-hold", hidePointer);
    return () => document.documentElement.classList.remove("gw-stage-hold");
  }, [hidePointer]);

  const reveal = useCallback(() => router.refresh(), [router]);
  const done = useCallback(() => setShow(null), []);

  return (
    <>
      {children}
      {show && <LaunchShow kind={show} openingDate={openingDate} onReveal={show === "launch" ? reveal : undefined} onDone={done} />}
      {stage && !show && <StageBadge online={online} holding={holding} preview={preview} />}
      {preview && !stage && <PreviewBar />}
    </>
  );
}

/** A small status chip for whoever runs the stage screen. Fades out until the pointer moves. */
function StageBadge({ online, holding, preview }: { online: boolean; holding: boolean; preview: boolean }) {
  const warn = !online || preview;
  return (
    <div className={`gw-stage-badge fixed bottom-4 left-4 z-[10006] flex max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-full px-4 py-2.5 font-mono text-[11px] font-medium uppercase leading-none tracking-[.16em] shadow-lg ${warn ? "gw-stage-warn bg-danger text-ivory" : "bg-night/85 text-ivory/80 backdrop-blur"}`}>
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${online ? "bg-lime" : "bg-ivory motion-safe:animate-pulse"}`} />
      {preview
        ? "Stage screen · this browser is previewing the site. End the preview in Admin → Launch."
        : !online
          ? "Stage screen · no connection, retrying…"
          : holding
            ? "Stage screen · ready for Launch · F = full screen"
            : "Stage screen · F = full screen"}
    </div>
  );
}

/** Staff preview while the public still sees the holding page. */
function PreviewBar() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="fixed bottom-4 left-1/2 z-[10006] flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-3 rounded-full bg-night py-2 pl-4 pr-2 text-[13px] text-ivory shadow-[0_12px_32px_-12px_rgba(11,26,21,.6)]">
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-amber">Preview</span>
      <span className="max-[520px]:hidden">Visitors still see the holding page.</span>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            await endLaunchPreview();
            router.refresh();
          })
        }
        className="h-8 rounded-full bg-ivory px-3.5 text-[12.5px] font-bold text-forest disabled:opacity-60"
      >
        End preview
      </button>
    </div>
  );
}
