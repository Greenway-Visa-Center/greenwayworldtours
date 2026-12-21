"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { planMessages as t } from "@/i18n/messages/en";
import {
  COUNTRIES,
  DESTINATIONS,
  DIAL_CODES,
  DIAL_LABEL,
  HOTELS,
  STYLES,
  enquirySchema,
  fieldErrors,
  type Enquiry,
} from "@/lib/enquiry/schema";
import { EASE, reducedMotion } from "@/lib/motion/core";
import { pad2, whatsappHref } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import { CtaGlyph } from "@/components/ui/Cta";
import { Photo } from "@/components/ui/Photo";
import { Turnstile } from "./Turnstile";

/* ------------------------------------------------------------------ data */

const DEST_CARDS: { k: (typeof DESTINATIONS)[number]; code: string; label: string; c1: string; c2: string; slot: string }[] = [
  { k: "Sri Lanka", code: "CMB", label: "Sigiriya", c1: "#E8C48C", c2: "#93AE7E", slot: "plan/sri-lanka" },
  { k: "Maldives", code: "MLE", label: "Lagoon", c1: "#7CC4C0", c2: "#1F6F78", slot: "plan/maldives" },
  { k: "India", code: "DEL", label: "Taj Mahal", c1: "#E2A55E", c2: "#7A3B2A", slot: "plan/india" },
  { k: "Other", code: "ANY", label: "World", c1: "#C9D8B4", c2: "#4C7A55", slot: "plan/other" },
];
const STYLE_ICONS: Record<(typeof STYLES)[number], string> = {
  Culture: "account_balance",
  "Nature & Wildlife": "forest",
  Beach: "beach_access",
  Spiritual: "temple_buddhist",
  Romantic: "favorite",
  Adventure: "hiking",
};
const HOTEL_SUB: Record<(typeof HOTELS)[number], string> = {
  Comfort: "3★ · Great value",
  Superior: "4★ · Most popular",
  Luxury: "5★ · Indulgent",
  Boutique: "Small & characterful",
};
const COUNTRY_CODE: Record<string, string> = {
  "Sri Lanka": "CMB", "United Kingdom": "LON", India: "DEL", Germany: "FRA", Australia: "SYD", "United States": "NYC",
  "United Arab Emirates": "DXB", Japan: "TYO", France: "PAR", China: "PEK", Russia: "MOW", Netherlands: "AMS", Other: "ANY",
};
const DEST_CODE: Record<string, string> = { "Sri Lanka": "CMB", Maldives: "MLE", India: "DEL", Other: "ANY" };

export interface TourOption {
  slug: string;
  title: string;
  styles: (typeof STYLES)[number][];
}

type Form = Omit<Enquiry, "dest" | "country" | "styles"> & {
  dest: Enquiry["dest"] | "";
  country: Enquiry["country"] | "";
  styles: (typeof STYLES)[number][];
};

export interface PlanPrefill {
  tour?: string;
  dest?: Enquiry["dest"];
  adults?: number;
  from?: string;
  service?: string;
  note?: string;
}

/* ------------------------------------------------------------- component */

export function PlanWizard({
  tours,
  prefill,
  turnstileSiteKey,
  whatsapp,
}: {
  tours: TourOption[];
  prefill: PlanPrefill;
  turnstileSiteKey?: string;
  whatsapp: string;
}) {
  const prefTour = tours.find((x) => x.slug === prefill.tour);
  const [form, setForm] = useState<Form>({
    dest: prefTour ? "Sri Lanka" : prefill.dest ?? "",
    tour: prefTour?.slug ?? "",
    service: prefill.service,
    dateMode: "exact",
    from: prefill.from ?? "",
    to: "",
    month: "",
    adults: prefill.adults ?? 2,
    children: 0,
    styles: prefTour?.styles ?? [],
    budget: 2500,
    hotel: "Superior",
    name: "",
    email: "",
    cc: "+94",
    phone: "",
    country: "",
    msg: prefill.note ?? "",
  });
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [done, setDone] = useState<{ ref: string } | null>(null);
  const [token, setToken] = useState<string | undefined>();
  const [today, setToday] = useState("");
  const [months, setMonths] = useState<string[]>([]);
  const startedAt = useRef(0);
  const fieldsRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLElement>(null);
  const prevStep = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
    setToday(new Date().toISOString().slice(0, 10));
    const d = new Date();
    d.setDate(1);
    setMonths(
      Array.from({ length: 12 }, (_, i) => {
        const m = new Date(d.getFullYear(), d.getMonth() + i + 1, 1);
        return `${m.toLocaleString("en", { month: "short" }).toUpperCase()} ${String(m.getFullYear()).slice(2)}`;
      }),
    );
  }, []);

  const set = useCallback(<K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => {
      if (!e[k as string] && !(k === "from" || k === "to" || k === "month")) return e;
      const { [k as string]: _omit, date: _d, ...rest } = e;
      void _omit;
      void _d;
      return rest;
    });
  }, []);

  // Slide the step content in from the direction of travel.
  useEffect(() => {
    const dir = step > prevStep.current ? 1 : -1;
    if (step !== prevStep.current) {
      prevStep.current = step;
      if (!reducedMotion() && fieldsRef.current) {
        fieldsRef.current.animate([{ opacity: 0, translate: `${dir * 40}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: EASE });
      }
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      // Move focus to the step heading for screen-reader users.
      document.getElementById("plan-title")?.focus({ preventScroll: true });
    }
  }, [step]);

  function validate(s: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (s === 0 && !form.dest) e.dest = "Choose a destination to continue.";
    if (s === 1) {
      if (form.dateMode === "exact") {
        if (!form.from || !form.to) e.date = "Add both departure and return dates — or switch to a flexible month.";
        else if (today && form.from < today) e.date = "Your departure date is in the past.";
        else if (form.to <= form.from) e.date = "Your return date needs to be after departure.";
      } else if (!form.month) e.date = "Pick the month you would like to travel.";
    }
    if (s === 2 && !form.styles.length) e.style = "Pick at least one travel style.";
    if (s >= 3) {
      const r = enquirySchema.safeParse(form);
      if (!r.success) {
        const all = fieldErrors(r.error.issues);
        for (const k of ["name", "email", "phone", "country", "msg"]) if (all[k]) e[k] = all[k];
        if (!form.country) e.country = "Select your country of residence.";
      }
    }
    return e;
  }

  async function submit() {
    setSending(true);
    setToast(null);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enquiry: form, startedAt: startedAt.current, turnstileToken: token, company: (document.getElementById("plan-company") as HTMLInputElement | null)?.value }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; error?: string; fields?: Record<string, string> };
      if (!res.ok || !body.ok || !body.ref) {
        if (body.fields) {
          setErrors(body.fields);
          const s = body.fields.name || body.fields.email || body.fields.phone || body.fields.country ? 3 : 0;
          setStep(s);
        }
        throw new Error(body.error || t.errorBody);
      }
      setDone({ ref: body.ref });
    } catch (err) {
      setToast((err as Error).message || t.errorBody);
    } finally {
      setSending(false);
    }
  }

  function onNext(e?: FormEvent) {
    e?.preventDefault();
    const errs = validate(step);
    if (Object.keys(errs).length) {
      setErrors(errs);
      // Focus the first invalid control.
      requestAnimationFrame(() => fieldsRef.current?.querySelector<HTMLElement>("[aria-invalid=true], [role=alert]")?.focus?.());
      return;
    }
    setErrors({});
    if (step < 4) {
      const n = step + 1;
      setStep(n);
      setMaxStep((m) => Math.max(m, n));
      return;
    }
    void submit();
  }

  // Take-off animation on success.
  useEffect(() => {
    if (!done) return;
    window.scrollTo(0, 0);
    const root = successRef.current;
    if (!root) return;
    const pl = root.querySelector<HTMLElement>("[data-takeoff]");
    if (!pl) return;
    if (reducedMotion()) {
      pl.style.display = "none";
      return;
    }
    const W = root.clientWidth;
    const H = root.clientHeight;
    const d = `M ${-80} ${H * 0.87} C ${W * 0.25} ${H * 0.87}, ${W * 0.42} ${H * 0.78}, ${W * 0.56} ${H * 0.6} S ${W * 0.82} ${H * 0.15}, ${W + 120} ${H * 0.03}`;
    pl.style.offsetPath = `path('${d}')`;
    pl.style.offsetRotate = "auto 90deg";
    pl.animate([{ offsetDistance: "0%", scale: 0.7 }, { offsetDistance: "100%", scale: 1.4 }], { duration: 2400, easing: "cubic-bezier(.55,0,.25,1)", fill: "forwards" });
    root.querySelectorAll<HTMLElement>("[data-in]").forEach((el) =>
      el.animate([{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }], { duration: 850, delay: Number(el.dataset.in), easing: EASE, fill: "backwards" }),
    );
  }, [done]);

  /* ------------------------------------------------------ derived display */
  const fmt = (v: string) =>
    v ? new Date(`${v}T00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" }).toUpperCase() : "—";
  const when = form.dateMode === "exact" ? (form.from ? `${fmt(form.from)} → ${fmt(form.to)}` : "—") : form.month ? `FLEX · ${form.month}` : "—";
  const pax = `${form.adults} AD${form.children ? ` · ${form.children} CH` : ""}`;
  const budgetLabel = `USD ${form.budget.toLocaleString("en-US")}${form.budget >= 10000 ? "+" : ""}`;
  const tourTitle = tours.find((x) => x.slug === form.tour)?.title;
  const fromCode = (form.country && COUNTRY_CODE[form.country]) || "———";
  const destCode = (form.dest && DEST_CODE[form.dest]) || "———";
  const goto = (i: number) => () => {
    setErrors({});
    setStep(i);
  };
  const summary = [
    { k: "DESTINATION", v: form.dest || "—", edit: goto(0) },
    { k: "TOUR", v: tourTitle ?? "TAILOR-MADE", edit: goto(0) },
    { k: "DATES", v: when, edit: goto(1) },
    { k: "PASSENGERS", v: pax, edit: goto(1) },
    { k: "STYLE", v: form.styles.length ? form.styles.join(", ") : "—", edit: goto(2) },
    { k: "BUDGET · CLASS", v: `${budgetLabel} · ${form.hotel}`, edit: goto(2) },
    { k: "CONTACT", v: form.phone ? `${form.cc} ${form.phone}` : "—", edit: goto(3) },
  ];
  const pct = step / 4;

  /* ---------------------------------------------------------------- render */
  if (done) {
    const first = form.name.trim().split(/\s+/)[0] || "traveller";
    return (
      <main
        id="main"
        ref={successRef}
        className="relative box-border grid min-h-[calc(100vh-67px)] flex-1 place-items-center overflow-hidden bg-[radial-gradient(90%_80%_at_50%_110%,#1F4537_0%,#0B1A15_65%)] px-6 py-[clamp(60px,8vw,120px)] text-ivory"
      >
        <svg aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M-40 520 C 250 520, 420 470, 560 360 S 820 90, 1060 20" fill="none" stroke="#B7DF62" strokeWidth="2" strokeDasharray="6 9" opacity=".55" />
        </svg>
        <span data-takeoff aria-hidden="true" className="icon absolute left-0 top-0 text-[72px] text-ivory [text-shadow:0_0_30px_rgba(183,223,98,.6)]">
          flight
        </span>
        <div role="status" className="relative z-[2] flex max-w-[760px] flex-col items-center gap-6 text-center">
          <span data-in="600" className="inline-flex items-center gap-2.5 rounded-full border border-lime/40 bg-lime/14 px-3.5 py-2 font-mono text-[11px] font-semibold leading-none tracking-[.2em] text-lime">
            <Icon name="check_circle" className="text-base" />
            {t.received} · {done.ref}
          </span>
          <h1 data-in="750" className="m-0 font-serif text-[clamp(48px,7vw,108px)] font-normal leading-[.95] tracking-[-.025em]">
            {t.successTitle} <em className="italic text-lime">{t.successEm}</em> ✈
          </h1>
          <p data-in="900" className="m-0 max-w-[50ch] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-ivory/82">
            {t.successBody(first, form.email)}
          </p>
          <div data-in="1050" className="flex flex-wrap justify-center gap-3">
            <Link href="/" data-route="→ HOME BASE" className="inline-flex h-[58px] items-center gap-2.5 rounded-full bg-lime px-7 font-extrabold text-forest">
              {t.home}
            </Link>
            <a href={whatsappHref(whatsapp, `Hi Greenway, my enquiry reference is ${done.ref}`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-[58px] items-center gap-2.5 rounded-full border border-ivory/35 px-[26px] font-semibold text-ivory">
              <Icon name="chat" className="text-xl" />
              {t.whatsapp}
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto box-border flex w-full max-w-[1280px] flex-1 flex-col gap-[clamp(28px,4vw,48px)] px-[clamp(16px,3vw,40px)] pb-16 pt-[clamp(28px,4vw,56px)]">
      <div className="flex flex-col gap-3.5">
        <span className="font-mono text-xs font-medium leading-none tracking-[.22em] text-muted">PLAN YOUR TRIP · {t.stepOf(step + 1, 5)}</span>
        <h1 id="plan-title" tabIndex={-1} className="m-0 font-serif text-[clamp(40px,5vw,72px)] font-normal leading-none tracking-[-.02em] outline-none">
          {t.steps[step].title}
        </h1>
      </div>

      {/* Flight-route stepper */}
      <nav aria-label="Progress" className="relative pt-1.5">
        <div aria-hidden="true" className="absolute inset-x-[10%] top-6 border-t-2 border-dashed border-forest/22" />
        <div aria-hidden="true" className="absolute left-[10%] top-[23px] h-[3px] rounded-[3px] bg-teal transition-[width] duration-[900ms] ease-out-expo" style={{ width: `${pct * 80}%` }} />
        <div
          aria-hidden="true"
          className="absolute top-6 z-[2] -ml-[19px] -mt-[19px] grid h-[38px] w-[38px] place-items-center rounded-full bg-lime shadow-[0_0_0_6px_rgba(183,223,98,.25)] transition-[left] duration-[900ms] ease-out-expo"
          style={{ left: `${10 + pct * 80}%` }}
        >
          <Icon name="flight" className="rotate-90 text-[22px]" />
        </div>
        <ol className="relative m-0 grid list-none grid-cols-5 p-0">
          {t.steps.map((st, i) => {
            const cur = i === step;
            const past = i < step;
            const locked = i > maxStep;
            return (
              <li key={st.code} className="flex flex-col items-center gap-2.5 text-center">
                <button
                  type="button"
                  onClick={goto(i)}
                  disabled={locked}
                  aria-current={cur ? "step" : undefined}
                  aria-label={`${st.code}: ${st.label}${past ? " (completed)" : ""}`}
                  className="grid h-[38px] w-[38px] place-items-center rounded-full border-2 p-0 font-mono text-[11px] font-semibold leading-none transition-all duration-400 disabled:cursor-default"
                  style={{
                    borderColor: cur ? "#1F6F78" : past ? "#17352D" : "rgba(23,53,45,.25)",
                    background: past ? "#17352D" : "#F7F7F2",
                    color: past ? "#B7DF62" : "#17352D",
                    opacity: cur ? 0 : 1,
                  }}
                >
                  {past ? "✓" : pad2(i + 1)}
                </button>
                <span className="hidden flex-col gap-1 min-[640px]:flex">
                  <span className="font-mono text-[9.5px] font-medium leading-none tracking-[.2em] text-teal">{st.code}</span>
                  <span className={`text-[13px] font-bold ${cur || past ? "text-forest" : "text-muted"}`}>{st.label}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex flex-wrap items-start gap-[clamp(28px,4vw,56px)]">
        <form onSubmit={onNext} noValidate className="flex min-w-0 flex-[1_1_560px] flex-col gap-8">
          {/* Honeypot (hidden from people and assistive tech). */}
          <input id="plan-company" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <div ref={fieldsRef} className="flex flex-col gap-8">
            {step === 0 && (
              <fieldset className="m-0 flex flex-col gap-5 border-0 p-0">
                <legend className="mb-4 font-mono text-[11px] font-medium leading-none tracking-[.2em] text-muted">{t.chooseDestination}</legend>
                <div className="grid grid-cols-2 gap-3 min-[640px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] min-[640px]:gap-3.5">
                  {DEST_CARDS.map((d) => {
                    const on = form.dest === d.k;
                    return (
                      <button
                        key={d.k}
                        type="button"
                        onClick={() => set("dest", d.k)}
                        aria-pressed={on}
                        className="relative overflow-hidden rounded-[22px] border-2 bg-paper p-0 text-left text-forest transition-all duration-[450ms] ease-out-expo"
                        style={{
                          borderColor: on ? "#17352D" : "rgba(23,53,45,.1)",
                          transform: on ? "translateY(-6px)" : "none",
                          boxShadow: on ? "0 20px 40px rgba(23,53,45,.16)" : "none",
                        }}
                      >
                        <div className="relative h-[90px] min-[640px]:h-[130px]">
                          <Photo image={{ slot: d.slot, label: d.label, alt: d.k, c1: d.c1, c2: d.c2 }} sizes="260px" tagClassName="left-2.5 bottom-2.5 max-[639px]:hidden" />
                        </div>
                        <div className="flex items-end justify-between gap-2 px-3.5 py-3 min-[640px]:px-[18px] min-[640px]:py-4">
                          <span className="flex flex-col gap-1.5">
                            <span className="font-sans text-xl font-extrabold leading-none tracking-[.02em] min-[640px]:text-2xl">{d.code}</span>
                            <span className="font-semibold">{d.k}</span>
                          </span>
                          <span className="grid h-[30px] w-[30px] place-items-center rounded-full transition-all duration-300" style={{ background: on ? "#B7DF62" : "rgba(23,53,45,.08)" }}>
                            <Icon name="check" className={`text-lg ${on ? "opacity-100" : "opacity-0"}`} />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <Field label={t.pickTour} className="max-w-[520px]">
                  <select
                    value={form.tour}
                    onChange={(e) => {
                      const v = e.target.value;
                      set("tour", v);
                      if (v) set("dest", "Sri Lanka");
                    }}
                    className={controlCls(false)}
                  >
                    <option value="">{t.noTour}</option>
                    {tours.map((x) => (
                      <option key={x.slug} value={x.slug}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                </Field>
                <ErrorLine msg={errors.dest} />
              </fieldset>
            )}

            {step === 1 && (
              <fieldset className="m-0 flex flex-col gap-7 border-0 p-0">
                <legend className="mb-4 font-mono text-[11px] font-medium leading-none tracking-[.2em] text-muted">{t.whenFlying}</legend>
                <div role="radiogroup" aria-label="Date type" className="flex gap-1 self-start rounded-full bg-sage p-1">
                  {(
                    [
                      ["exact", t.exactDates],
                      ["flex", t.flexibleMonth],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={form.dateMode === k}
                      onClick={() => set("dateMode", k)}
                      className={`h-10 rounded-full border-0 px-[18px] text-sm font-bold ${form.dateMode === k ? "bg-forest text-ivory" : "bg-transparent text-forest"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {form.dateMode === "exact" ? (
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6">
                    <Field label={t.depart}>
                      <input type="date" min={today || undefined} value={form.from} onChange={(e) => set("from", e.target.value)} aria-invalid={!!errors.date} className={controlCls(!!errors.date)} />
                    </Field>
                    <Field label={t.return}>
                      <input type="date" min={form.from || today || undefined} value={form.to} onChange={(e) => set("to", e.target.value)} aria-invalid={!!errors.date} className={controlCls(!!errors.date)} />
                    </Field>
                  </div>
                ) : (
                  <div role="radiogroup" aria-label="Month" className="flex flex-wrap gap-2">
                    {months.map((m) => {
                      const on = form.month === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => set("month", m)}
                          className={`h-11 rounded-full border px-4 font-mono text-xs font-semibold leading-none tracking-[.08em] ${on ? "border-forest bg-forest text-ivory" : "border-forest/22 bg-transparent text-forest"}`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                )}
                <ErrorLine msg={errors.date} />
                <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
                  {(
                    [
                      ["adults", t.adults, t.adultsHint, 1, 30],
                      ["children", t.children, t.childrenHint, 0, 20],
                    ] as const
                  ).map(([k, label, hint, min, max]) => (
                    <div key={k} className="flex items-center justify-between rounded-[20px] border border-forest/10 bg-paper px-5 py-[18px]">
                      <span className="flex flex-col gap-1">
                        <span className="font-bold">{label}</span>
                        <span className="text-[13px] text-muted">{hint}</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <button type="button" onClick={() => set(k, Math.max(min, form[k] - 1))} aria-label={`Remove ${label.toLowerCase().replace(/s$/, "")}`} className="grid h-11 w-11 place-items-center rounded-full border border-forest/25">
                          <Icon name="remove" className="text-lg" />
                        </button>
                        <span aria-live="polite" className="min-w-6 text-center font-mono text-xl font-semibold leading-none">
                          {form[k]}
                        </span>
                        <button type="button" onClick={() => set(k, Math.min(max, form[k] + 1))} aria-label={`Add ${label.toLowerCase().replace(/s$/, "")}`} className="grid h-11 w-11 place-items-center rounded-full border border-forest/25">
                          <Icon name="add" className="text-lg" />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset className="m-0 flex flex-col gap-8 border-0 p-0">
                <legend className="mb-4 font-mono text-[11px] font-medium leading-none tracking-[.2em] text-muted">{t.travelStyle}</legend>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,170px),1fr))] gap-2.5">
                  {STYLES.map((s) => {
                    const on = form.styles.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => set("styles", on ? form.styles.filter((x) => x !== s) : [...form.styles, s])}
                        aria-pressed={on}
                        className={`flex h-[60px] items-center gap-3 rounded-[18px] border-[1.5px] px-[18px] text-left text-[15px] font-bold transition-all duration-300 ${on ? "border-forest bg-forest text-ivory" : "border-forest/14 bg-paper text-forest"}`}
                      >
                        <Icon name={STYLE_ICONS[s]} className="text-[22px]" />
                        {s}
                      </button>
                    );
                  })}
                </div>
                <ErrorLine msg={errors.style} />
                <label className="flex flex-col gap-3.5 rounded-[22px] border border-forest/10 bg-paper p-[22px]">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">{t.budget}</span>
                    <span className="font-serif text-[32px] leading-none">{budgetLabel}</span>
                  </span>
                  <input type="range" min={500} max={10000} step={250} value={form.budget} onChange={(e) => set("budget", Number(e.target.value))} className="w-full" aria-valuetext={budgetLabel} />
                  <span className="flex justify-between font-mono text-[11px] font-medium leading-none text-muted">
                    <span>USD 500</span>
                    <span>USD 10,000+</span>
                  </span>
                </label>
                <div className="flex flex-col gap-3">
                  <span id="hotel-label" className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">{t.hotelClass}</span>
                  <div role="radiogroup" aria-labelledby="hotel-label" className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2">
                    {HOTELS.map((h) => {
                      const on = form.hotel === h;
                      return (
                        <button
                          key={h}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => set("hotel", h)}
                          className={`flex flex-col items-start gap-1.5 rounded-2xl border-[1.5px] px-4 py-3.5 text-left ${on ? "border-forest bg-forest text-ivory" : "border-forest/14 bg-paper text-forest"}`}
                        >
                          <span className="font-bold">{h}</span>
                          <span className="text-xs opacity-80">{HOTEL_SUB[h]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </fieldset>
            )}

            {step === 3 && (
              <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-6 gap-y-7 border-0 p-0">
                <legend className="mb-4 font-mono text-[11px] font-medium leading-none tracking-[.2em] text-muted">{t.passenger}</legend>
                <Field label={t.fullName} error={errors.name}>
                  <input type="text" autoComplete="name" maxLength={100} value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} placeholder={t.fullNamePh} className={controlCls(!!errors.name)} />
                </Field>
                <Field label={t.email} error={errors.email}>
                  <input type="email" autoComplete="email" maxLength={254} value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} placeholder="you@example.com" className={controlCls(!!errors.email)} />
                </Field>
                <Field label={t.phone} error={errors.phone} as="div">
                  <div className="flex gap-2.5">
                    <select aria-label="Country code" value={form.cc} onChange={(e) => set("cc", e.target.value as Form["cc"])} className={`${controlCls(false).replace("w-full ", "")} w-[104px] shrink-0 font-mono text-[15px]`}>
                      {DIAL_CODES.map((c) => (
                        <option key={c} value={c}>
                          {DIAL_LABEL[c]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      aria-label="Phone or WhatsApp number"
                      autoComplete="tel-national"
                      maxLength={25}
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      aria-invalid={!!errors.phone}
                      placeholder="77 123 4567"
                      className={`${controlCls(!!errors.phone)} min-w-0 flex-1`}
                    />
                  </div>
                </Field>
                <Field label={t.country} error={errors.country}>
                  <select value={form.country} onChange={(e) => set("country", e.target.value as Form["country"])} aria-invalid={!!errors.country} className={controlCls(!!errors.country)}>
                    <option value="">{t.selectCountry}</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t.message} className="col-span-full" error={errors.msg}>
                  <textarea rows={4} maxLength={2000} value={form.msg} onChange={(e) => set("msg", e.target.value)} placeholder={t.messagePh} className={`${controlCls(false)} resize-y text-base font-normal leading-normal`} />
                </Field>
                <span className="col-span-full text-[13px] text-muted">
                  {t.privacy.replace(" See our privacy policy.", " ")}
                  <Link href="/privacy" className="underline">
                    Privacy policy
                  </Link>
                  .
                </span>
              </fieldset>
            )}

            {step === 4 && (
              <div className="flex flex-col gap-5">
                <span className="font-mono text-[11px] font-medium leading-none tracking-[.2em] text-muted">{t.checkPass}</span>
                <div className="flex flex-wrap overflow-hidden rounded-[26px] drop-shadow-[0_24px_40px_rgba(23,53,45,.16)]">
                  <div className="flex min-w-0 flex-[1_1_380px] flex-col bg-paper">
                    <div className="flex justify-between bg-forest px-6 py-3.5 font-mono text-[10px] font-medium leading-none tracking-[.2em] text-ivory">
                      <span>GREENWAY WORLD TOURS · ENQUIRY</span>
                      <span className="text-lime">NEW</span>
                    </div>
                    <div className="flex flex-col gap-[22px] p-[26px]">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">FROM</span>
                          <span className="font-sans text-[40px] font-extrabold leading-none">{fromCode}</span>
                          <span className="text-[13px] text-muted">{form.country || "Your country"}</span>
                        </div>
                        <div aria-hidden="true" className="flex flex-1 items-center gap-2 text-teal">
                          <span className="flex-1 border-t-[1.5px] border-dashed border-current opacity-50" />
                          <Icon name="flight" className="rotate-90 text-[26px]" />
                          <span className="flex-1 border-t-[1.5px] border-dashed border-current opacity-50" />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">TO</span>
                          <span className="font-sans text-[40px] font-extrabold leading-none">{destCode}</span>
                          <span className="text-[13px] text-muted">{form.dest || "Destination"}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-[18px] border-t border-forest/12 pt-[18px]">
                        {summary.map((r) => (
                          <div key={r.k} className="flex flex-col gap-1.5">
                            <span className="font-mono text-[9.5px] font-medium leading-none tracking-[.2em] text-muted">{r.k}</span>
                            <span className="break-words font-mono text-sm font-semibold leading-[1.3]">{r.v}</span>
                            <button type="button" onClick={r.edit} className="self-start border-0 bg-transparent p-0 text-xs font-bold text-teal underline" aria-label={`Edit ${r.k.toLowerCase()}`}>
                              Edit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex min-w-[200px] flex-[0_1_220px] flex-col justify-between gap-[18px] border-l-2 border-dashed border-forest/25 bg-paper p-[26px]">
                    <span className="flex flex-col gap-1.5">
                      <span className="font-mono text-[9.5px] font-medium leading-none tracking-[.2em] text-muted">PASSENGER</span>
                      <span className="font-serif text-[26px] leading-[1.1]">{form.name || "Passenger"}</span>
                      <span className="break-all text-[13px] text-muted">{form.email || "your email"}</span>
                    </span>
                    <div aria-hidden="true" className="barcode h-14 rounded-[2px]" />
                    <span className="font-mono text-[10px] font-medium leading-snug tracking-[.12em] text-muted">NO PAYMENT NOW · REPLY &lt; 24H</span>
                  </div>
                </div>
                <Turnstile siteKey={turnstileSiteKey} onToken={setToken} />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest/12 pt-6">
            {step > 0 ? (
              <button type="button" onClick={goto(step - 1)} className="inline-flex h-[54px] items-center gap-2 rounded-full border border-forest/25 bg-transparent px-[22px] font-bold">
                <Icon name="arrow_back" className="text-xl" />
                {t.back}
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              data-magnetic
              disabled={sending || (step === 4 && !!turnstileSiteKey && !token)}
              aria-busy={sending}
              className="cta inline-flex h-[60px] items-center gap-3.5 rounded-full border-0 bg-lime px-[30px] text-base font-extrabold text-forest disabled:opacity-75"
            >
              {sending && <span aria-hidden="true" className="h-[18px] w-[18px] animate-spin rounded-full border-[2.5px] border-forest/25 border-t-forest" />}
              {sending ? t.sending : step === 4 ? t.send : t.continue}
              <CtaGlyph />
            </button>
          </div>
        </form>

        {step < 4 && (
          <aside aria-label="Live trip summary" className="sticky top-24 hidden flex-[0_0_340px] flex-col gap-3.5 min-[1100px]:flex">
            <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">{t.livePass}</span>
            <div className="overflow-hidden rounded-3xl bg-forest text-ivory shadow-[0_24px_50px_rgba(23,53,45,.2)]">
              <div className="flex items-center gap-3 px-6 py-[22px]">
                <span className="flex flex-col gap-1">
                  <span className="font-mono text-[9.5px] font-medium leading-none tracking-[.2em] text-lime">FROM</span>
                  <span className="font-sans text-[30px] font-extrabold leading-none">{fromCode}</span>
                </span>
                <span aria-hidden="true" className="flex-1 border-t-[1.5px] border-dashed border-ivory/40" />
                <Icon name="flight" className="rotate-90 text-[22px] text-lime" />
                <span aria-hidden="true" className="flex-1 border-t-[1.5px] border-dashed border-ivory/40" />
                <span className="flex flex-col items-end gap-1">
                  <span className="font-mono text-[9.5px] font-medium leading-none tracking-[.2em] text-lime">TO</span>
                  <span className="font-sans text-[30px] font-extrabold leading-none">{destCode}</span>
                </span>
              </div>
              <div className="mx-3.5 border-t-2 border-dashed border-ivory/18" />
              <dl className="m-0 grid grid-cols-2 gap-4 px-6 pb-6 pt-5">
                {[
                  ["DATES", when],
                  ["PAX", pax],
                  ["CLASS", form.hotel.toUpperCase()],
                  ["BUDGET", budgetLabel],
                  ["STYLE", form.styles.length ? form.styles.join(" · ").toUpperCase() : "—"],
                  ["TOUR", tourTitle?.toUpperCase() ?? "TAILOR-MADE"],
                ].map(([k, v]) => (
                  <div key={k} className="flex min-w-0 flex-col gap-1.5">
                    <dt className="font-mono text-[9px] font-medium leading-none tracking-[.2em] text-ivory/65">{k}</dt>
                    <dd className="m-0 font-mono text-[13px] font-semibold leading-[1.3] [overflow-wrap:anywhere]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <span className="flex items-center gap-2 text-[13px] text-muted">
              <Icon name="lock" className="text-lg" />
              {t.noPayment}
            </span>
          </aside>
        )}
      </div>

      {toast && (
        <div role="alert" className="fixed left-1/2 top-[84px] z-60 box-border flex w-[min(520px,calc(100vw-32px))] -translate-x-1/2 items-start gap-3.5 rounded-[18px] bg-forest px-[18px] py-4 text-ivory shadow-[0_20px_50px_rgba(11,26,21,.35)]">
          <Icon name="cloud_off" className="text-[22px] text-amber" />
          <span className="flex flex-1 flex-col gap-1">
            <strong>{t.errorTitle}</strong>
            <span className="text-sm text-ivory/80">{toast}</span>
          </span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss" className="grid h-8 w-8 place-items-center rounded-full border-0 bg-ivory/12 text-ivory">
            <Icon name="close" className="text-lg" />
          </button>
        </div>
      )}
    </main>
  );
}

/* --------------------------------------------------------------- helpers */

const controlCls = (invalid: boolean) =>
  `peer w-full border-0 border-b bg-transparent py-3 text-[17px] font-semibold text-forest outline-none ${invalid ? "border-danger" : "border-forest/25"}`;

function Field({
  label,
  children,
  error,
  className = "",
  as = "label",
}: {
  label: string;
  children: ReactNode;
  error?: string;
  className?: string;
  as?: "label" | "div";
}) {
  const Tag = as;
  return (
    <Tag className={`relative flex flex-col gap-2 ${className}`}>
      <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">{label}</span>
      <span className="group/field relative block">
        {children}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-teal transition-transform duration-[600ms] ease-out-expo group-focus-within/field:scale-x-100" />
      </span>
      {error && (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {error}
        </span>
      )}
    </Tag>
  );
}

function ErrorLine({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <span role="alert" tabIndex={-1} className="flex items-center gap-2 text-sm font-semibold text-danger outline-none">
      <Icon name="error" className="text-lg" />
      {msg}
    </span>
  );
}

