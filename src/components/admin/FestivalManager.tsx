"use client";

import { useEffect, useId, useMemo, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { saveContent } from "@/app/admin/(console)/content/actions";
import {
  FESTIVAL_IDS,
  FESTIVALS,
  STRENGTH_LABELS,
  colomboDate,
  festivalStatus,
  formatYmd,
  activeFestival,
  type FestivalId,
  type FestivalSettings,
} from "@/lib/festivals";
import { FestivalGlyph } from "@/components/festive/art";
import { Badge, Button, Card, Field, Notice, control, cx, mono, type BadgeTone } from "./ui";

/*
 * Admin → Festivals. One card per festival theme: switch it on now, schedule it, or leave it off;
 * edit the greeting and link; choose how much animation and where. Saved as the "festivals"
 * site_content key through the same checked action as every other content section.
 */

type All = Record<FestivalId, FestivalSettings>;
type Errors = Record<string, string>;

const MODE_OPTIONS: { value: FestivalSettings["mode"]; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "on", label: "On now" },
  { value: "scheduled", label: "Scheduled" },
];

const STATUS: Record<ReturnType<typeof festivalStatus>, { tone: BadgeTone; label: string }> = {
  live: { tone: "lime", label: "Showing now" },
  upcoming: { tone: "teal", label: "Scheduled" },
  ended: { tone: "muted", label: "Ended" },
  off: { tone: "muted", label: "Off" },
};

export function FestivalManager({ initial, updated }: { initial: All; updated?: string | null }) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [value, setValue] = useState<All>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(value) !== saved, [value, saved]);
  const today = colomboDate();
  const live = activeFestival(JSON.parse(saved) as All);

  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const set = (id: FestivalId, patch: Partial<FestivalSettings>) => {
    setValue((v) => {
      const next = { ...v, [id]: { ...v[id], ...patch } };
      // Only one theme can be on: switching one on switches any other "on" theme off.
      if (patch.mode === "on") for (const o of FESTIVAL_IDS) if (o !== id && next[o].mode === "on") next[o] = { ...next[o], mode: "off" };
      return next;
    });
  };

  const save = () =>
    start(async () => {
      setStatus(null);
      const r = await saveContent("festivals", value);
      if (r.ok) {
        setErrors({});
        setSaved(JSON.stringify(value));
        setStatus({ tone: "success", text: "Saved. The website is updated." });
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        setStatus({ tone: "error", text: r.error });
      }
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest/10 bg-forest px-5 py-4 text-ivory">
        <span className={cx(mono, "text-lime")}>On the website now</span>
        <span className="text-[15px] font-bold">{live ? `${FESTIVALS[live.id].name} theme` : "No festival theme"}</span>
        {live && (
          <a href="/" target="_blank" rel="noopener" className="ml-auto text-[13px] font-semibold text-lime underline underline-offset-4">
            Open the website
          </a>
        )}
      </div>

      {FESTIVAL_IDS.map((id) => (
        <FestivalCard key={id} id={id} value={value[id]} onChange={(p) => set(id, p)} errors={errors} today={today} dirty={dirty} />
      ))}

      {status && <Notice tone={status.tone}>{status.text}</Notice>}
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-forest/10 bg-ivory/95 p-2.5 shadow-[0_10px_30px_-18px_rgba(11,26,21,.5)] backdrop-blur">
        <Button type="submit" icon="check" disabled={pending || !dirty}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        {dirty && (
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => {
              setValue(JSON.parse(saved));
              setErrors({});
              setStatus(null);
            }}
          >
            Discard
          </Button>
        )}
        <span className="text-[12.5px] text-muted">{dirty ? "Unsaved changes" : updated ? `Last saved ${updated}` : "No changes"}</span>
      </div>
    </form>
  );
}

function FestivalCard({ id, value: v, onChange, errors, today, dirty }: { id: FestivalId; value: FestivalSettings; onChange: (p: Partial<FestivalSettings>) => void; errors: Errors; today: string; dirty: boolean }) {
  const info = FESTIVALS[id];
  const uid = useId();
  const e = (k: string) => errors[`${id}.${k}`];
  const st = festivalStatus(v, today);
  const when =
    v.mode === "scheduled" ? `${formatYmd(v.start)} – ${formatYmd(v.end)}` : v.mode === "on" ? "Until you switch it off" : "Not showing";

  return (
    <Card
      code={info.short.toUpperCase()}
      title={
        <span className="flex items-center gap-2.5">
          <span className={cx("grid size-9 place-items-center rounded-full", id === "christmas" ? "bg-[#C42B2B] text-white" : "bg-forest text-[#F2C14E]")}>
            <FestivalGlyph id={id} className="size-5" />
          </span>
          {info.name}
        </span>
      }
      description={info.description}
      actions={
        <div className="flex flex-col items-end gap-1.5">
          <Badge tone={STATUS[st].tone}>{STATUS[st].label}</Badge>
          <span className="text-[12px] text-muted">
            {when}
            {dirty ? " (after saving)" : ""}
          </span>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <Segmented label="Theme" name={`${uid}-mode`} options={MODE_OPTIONS} value={v.mode} onChange={(mode) => onChange({ mode })} error={e("mode")} />

        {v.mode === "scheduled" && (
          <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2">
            <Field label="First day" htmlFor={`${uid}-start`} hint="Starts at midnight, Sri Lanka time." error={e("start")}>
              <input id={`${uid}-start`} type="date" value={v.start} onChange={(ev) => onChange({ start: ev.target.value })} aria-invalid={e("start") ? true : undefined} className={cx(control, "font-mono")} />
            </Field>
            <Field label="Last day" htmlFor={`${uid}-end`} hint="Ends at the end of this day." error={e("end")}>
              <input id={`${uid}-end`} type="date" value={v.end} onChange={(ev) => onChange({ end: ev.target.value })} aria-invalid={e("end") ? true : undefined} className={cx(control, "font-mono")} />
            </Field>
          </div>
        )}

        <Field label="Greeting" htmlFor={`${uid}-greeting`} hint={`Shown in the greeting bar at the top. Leave empty for: “${info.greeting}”.`} error={e("greeting")}>
          <input id={`${uid}-greeting`} value={v.greeting} maxLength={120} placeholder={info.greeting} onChange={(ev) => onChange({ greeting: ev.target.value })} aria-invalid={e("greeting") ? true : undefined} className={control} />
        </Field>

        <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2">
          <Field label="Link text (optional)" htmlFor={`${uid}-ll`} hint="E.g. See festive offers" error={e("linkLabel")}>
            <input id={`${uid}-ll`} value={v.linkLabel} maxLength={40} onChange={(ev) => onChange({ linkLabel: ev.target.value })} aria-invalid={e("linkLabel") ? true : undefined} className={control} />
          </Field>
          <Field label="Link goes to (optional)" htmlFor={`${uid}-lh`} hint="A page on this site, e.g. /tours, or a full https:// link." error={e("linkHref")}>
            <input id={`${uid}-lh`} value={v.linkHref} maxLength={500} placeholder="/tours" onChange={(ev) => onChange({ linkHref: ev.target.value })} aria-invalid={e("linkHref") ? true : undefined} className={cx(control, "font-mono")} />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-5 min-[760px]:grid-cols-2">
          <Segmented
            label="Amount of animation"
            name={`${uid}-strength`}
            options={(Object.keys(STRENGTH_LABELS) as FestivalSettings["strength"][]).map((k) => ({ value: k, label: STRENGTH_LABELS[k].label }))}
            value={v.strength}
            onChange={(strength) => onChange({ strength })}
            hint={STRENGTH_LABELS[v.strength].hint}
          />
          <Segmented
            label="Where"
            name={`${uid}-scope`}
            options={[
              { value: "site", label: "Whole website" },
              { value: "home", label: "Home page only" },
            ]}
            value={v.scope}
            onChange={(scope) => onChange({ scope })}
          />
        </div>

        <details className="group rounded-2xl border border-forest/10 bg-ivory/60 px-4 py-3">
          <summary className="cursor-pointer text-[13px] font-bold text-forest">What visitors see</summary>
          <ul className="m-0 mt-2.5 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-muted">
            {info.effects.map((x) => (
              <li key={x}>{x}</li>
            ))}
            <li>Visitors who prefer less motion get a still version, and anyone can turn the effects off.</li>
          </ul>
        </details>

        <div className="flex flex-wrap gap-2">
          <a href={`/?festival=${id}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-2 rounded-full border border-forest/25 bg-paper px-3.5 text-[13px] font-bold text-forest hover:border-forest">
            Preview on the website
          </a>
          {id === "newYear" && (
            <a href={`/?festival=newYear&finale=1`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-2 rounded-full border border-forest/25 bg-paper px-3.5 text-[13px] font-bold text-forest hover:border-forest">
              Preview the midnight celebration
            </a>
          )}
          <span className="self-center text-[12px] text-muted">Opens in a new tab with the saved greeting. Visitors don’t see a preview.</span>
        </div>
      </div>
    </Card>
  );
}

function Segmented<T extends string>({ label, name, options, value, onChange, hint, error }: { label: string; name: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; hint?: ReactNode; error?: string }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 p-0 text-[13px] font-bold text-forest">{label}</legend>
      <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-full border border-forest/15 bg-ivory p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              "relative cursor-pointer rounded-full px-3.5 py-2 text-[13px] font-bold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber",
              value === o.value ? "bg-forest text-ivory" : "text-forest hover:bg-forest/[.06]",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      {error ? <span className="text-[13px] font-semibold text-danger">{error}</span> : hint ? <span className="text-[12.5px] text-muted">{hint}</span> : null}
    </fieldset>
  );
}
