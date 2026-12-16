"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { launchWebsite, rehearseShow, setOpeningDate, startLaunchPreview, turnOnHoldingPage, type LaunchResult } from "@/app/admin/(console)/launch/actions";
import { endLaunchPreview } from "@/lib/launch-actions";
import { openingLabels, type LaunchState } from "@/lib/launch";
import { Icon } from "@/components/ui/Icon";
import { Badge, Button, Card, Field, Notice, control, cx, formatDateTime, mono } from "./ui";

/*
 * Admin → Launch: turn on the holding page, preview the site, set up the stage screen,
 * rehearse the show, and the hold-to-launch button for the ceremony.
 */

type Msg = { tone: "success" | "error"; text: string } | null;

export function LaunchControl({ initial, previewing: initialPreview }: { initial: LaunchState; previewing: boolean }) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [previewing, setPreviewing] = useState(initialPreview);
  const [date, setDate] = useState(initial.openingDate);
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, start] = useTransition();
  const [origin, setOrigin] = useState("");
  const [justLaunched, setJustLaunched] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the site address is only known in the browser
    setOrigin(window.location.origin);
  }, []);

  const act = (fn: () => Promise<LaunchResult>, after?: (r: LaunchResult & { ok: true }) => void) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        setState(r.state);
        setMsg({ tone: "success", text: r.message });
        after?.(r);
        router.refresh();
      } else setMsg({ tone: "error", text: r.error });
    });

  const holding = state.phase === "holding";
  const stageUrl = `${origin}/?stage=1`;

  return (
    <div className="flex max-w-[920px] flex-col gap-5">
      {/* Where things stand */}
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          {holding ? <Badge tone="amber">Holding page on</Badge> : state.launchedAt ? <Badge tone="lime">Live</Badge> : <Badge>Open</Badge>}
          <p className="m-0 min-w-0 flex-1 text-[15px] text-forest">
            {holding
              ? "Visitors see the “Boarding soon” page. The website is hidden until you press Launch."
              : state.launchedAt
                ? `The website is open. Launched ${formatDateTime(state.launchedAt)}.`
                : "The website is open to everyone. Turn on the holding page to hide it until the opening."}
          </p>
        </div>
        {msg && (
          <Notice tone={msg.tone} className="mt-4">
            {msg.text}
          </Notice>
        )}
      </Card>

      {justLaunched && (
        <div className="rounded-[22px] bg-night p-6 text-center text-ivory">
          <span className={cx(mono, "text-lime")}>GW 0101 · DEPARTED</span>
          <p className="m-0 mt-3 font-serif text-[clamp(28px,4vw,40px)] leading-tight">
            Congratulations. <em className="italic text-lime">Greenway World Tours is open.</em>
          </p>
        </div>
      )}

      {!holding && (
        <Card
          code={state.launchedAt ? "TESTING ONLY" : "BEFORE THE OPENING"}
          title={state.launchedAt ? "Bring back the holding page" : "Hide the website until the opening"}
          description={
            state.launchedAt
              ? "Only for testing before the real opening: visitors see “Boarding soon” again and you can launch once more."
              : "Visitors will see a “Boarding soon” page with a departures board, an email sign-up and your WhatsApp and phone. You can still preview the website yourself."
          }
        >
          <Button
            variant={state.launchedAt ? "danger" : "dark"}
            icon="lock"
            disabled={pending}
            onClick={() => {
              if (confirm("Turn on the holding page? Visitors will see “Boarding soon” instead of the website.")) act(turnOnHoldingPage);
            }}
          >
            Turn on holding page
          </Button>
        </Card>
      )}

      {holding && (
        <>
          <Card code="STEP 1" title="Check everything before the event" description="The public sees the holding page; you can see the website in this browser.">
            <div className="flex flex-col gap-4">
              {previewing ? (
                <div className="flex flex-wrap items-center gap-2">
                  <a href="/" target="_blank" rel="noopener" className={cx("inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-forest")}>
                    <Icon name="public" className="text-[1.25em]" />
                    Open the website
                  </a>
                  <Button
                    variant="outline"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        await endLaunchPreview();
                        setPreviewing(false);
                        setMsg({ tone: "success", text: "Preview ended. This browser sees the holding page again." });
                      })
                    }
                  >
                    End preview
                  </Button>
                </div>
              ) : (
                <Button variant="outline" icon="view" disabled={pending} onClick={() => act(startLaunchPreview, () => setPreviewing(true))}>
                  Preview the website
                </Button>
              )}
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  act(() => setOpeningDate(date));
                }}
              >
                <Field label="Opening date on the holding page" htmlFor="opening-date" hint={`Shown as “${openingLabels(date || state.openingDate).long}”.`} className="w-[240px]">
                  <input id="opening-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={control} />
                </Field>
                <Button type="submit" variant="outline" disabled={pending || date === state.openingDate} className="mb-[22px]">
                  Save date
                </Button>
              </form>
            </div>
          </Card>

          <Card code="STEP 2" title="Set up the big screen at the venue" description="The stage screen shows the departures board and reacts to the Launch button within 2 seconds.">
            <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-[14.5px] leading-relaxed text-forest marker:font-bold marker:text-moss">
              <li>
                On the computer connected to the screen, open <code className="rounded bg-forest/[.06] px-1.5 py-0.5 font-mono text-[13px]">{stageUrl}</code>{" "}
                <a href="/?stage=1" target="_blank" rel="noopener" className="font-bold text-moss underline">
                  open it now
                </a>
                .
              </li>
              <li>Press <kbd className="rounded border border-forest/20 bg-paper px-1.5 font-mono text-[12px]">F</kbd> for full screen. The mouse pointer hides and the screen won’t go to sleep.</li>
              <li>Use a browser that is <strong>not</strong> previewing the site, keep it online (a phone hotspot is a good backup) and turn the volume down; the show is silent.</li>
              <li>Rehearse below to check it reacts, then leave it on the holding page.</li>
            </ol>
          </Card>

          <Card code="STEP 3" title="Rehearse" description="Plays the show on every stage screen without opening the website. Holding pages that visitors have open are not affected.">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" icon="sync" disabled={pending} onClick={() => act(rehearseShow)}>
                Play rehearsal on stage screens
              </Button>
              <a href="/?rehearse=1" target="_blank" rel="noopener" className="text-sm font-bold text-moss underline">
                Watch it on this device
              </a>
            </div>
          </Card>

          <section className="flex flex-col items-center gap-5 rounded-[26px] bg-[radial-gradient(120%_100%_at_50%_100%,#1d4236,#0B1A15_70%)] px-5 py-10 text-center text-ivory">
            <span className={cx(mono, "text-amber")}>STEP 4 · AT THE CEREMONY</span>
            <h2 className="m-0 font-serif text-[clamp(30px,4vw,44px)] font-normal leading-tight">
              Open the website <em className="italic text-lime">to the world.</em>
            </h2>
            <p className="m-0 max-w-[52ch] text-[14.5px] leading-relaxed text-ivory/75">
              Press and hold for two seconds. Every stage screen and every open holding page plays the opening show, then the website appears. From that moment everyone sees the website.
            </p>
            <HoldToLaunch
              disabled={pending}
              onLaunch={() =>
                act(launchWebsite, () => {
                  setJustLaunched(true);
                  navigator.vibrate?.([40, 60, 120]);
                })
              }
            />
          </section>
        </>
      )}
    </div>
  );
}

/** A round button that must be held for HOLD_MS, so a stray tap on a phone can't launch. */
const HOLD_MS = 2000;

function HoldToLaunch({ onLaunch, disabled }: { onLaunch: () => void; disabled?: boolean }) {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const t0 = useRef(0);
  const fired = useRef(false);

  const tick = (now: number) => {
    const v = Math.min(1, (now - t0.current) / HOLD_MS);
    setP(v);
    if (v >= 1) {
      fired.current = true;
      onLaunch();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };
  const begin = () => {
    if (disabled || fired.current) return;
    cancelAnimationFrame(raf.current);
    t0.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  const cancel = () => {
    cancelAnimationFrame(raf.current);
    if (!fired.current) setP(0);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const R = 92;
  const C = 2 * Math.PI * R;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label="Launch the website: press and hold for two seconds"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="relative grid size-[200px] touch-none select-none place-items-center rounded-full outline-none [-webkit-touch-callout:none] focus-visible:ring-4 focus-visible:ring-amber disabled:opacity-60"
    >
      <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(247 247 242 / .14)" strokeWidth="8" />
        <circle cx="100" cy="100" r={R} fill="none" stroke="#B7DF62" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
      </svg>
      <span
        className={cx(
          "grid size-[164px] place-items-center rounded-full bg-lime text-forest shadow-[0_0_0_10px_rgb(183_223_98_/_.12),0_20px_50px_-12px_rgb(183_223_98_/_.55)] transition-transform",
          p > 0 && p < 1 && "scale-95",
        )}
      >
        <span className="flex flex-col items-center gap-1.5">
          <Icon name="flight_takeoff" className="text-[44px]" />
          <span className="text-[15px] font-extrabold leading-none">{p >= 1 ? "Launched" : p > 0 ? "Keep holding…" : "Hold to launch"}</span>
        </span>
      </span>
    </button>
  );
}
