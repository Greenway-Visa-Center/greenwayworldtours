/**
 * Festival themes: which festivals exist, their settings, and which one is showing right now.
 *
 * Each theme's look and animation is built in code (src/components/festive). Staff only switch
 * themes on or off, schedule them and edit the greeting (Admin → Festivals). Settings are stored
 * as the "festivals" site_content key.
 *
 * Shared by the server and the browser. The browser decides what is live from the saved dates, so
 * a scheduled theme starts and ends exactly on time (Sri Lanka time) without a rebuild.
 */

export const FESTIVAL_IDS = ["christmas", "newYear"] as const;
export type FestivalId = (typeof FESTIVAL_IDS)[number];

export const FESTIVAL_MODES = ["off", "on", "scheduled"] as const;
export const FESTIVAL_STRENGTHS = ["subtle", "normal", "full"] as const;
export const FESTIVAL_SCOPES = ["site", "home"] as const;

export interface FestivalSettings {
  /** off · on (showing now, until switched off) · scheduled (between start and end) */
  mode: (typeof FESTIVAL_MODES)[number];
  /** First and last day, YYYY-MM-DD, Sri Lanka time (both days included). */
  start: string;
  end: string;
  /** Shown in the greeting bar. Empty = the theme's built-in greeting. */
  greeting: string;
  /** Optional link in the greeting bar, e.g. to a festive offer. */
  linkLabel: string;
  linkHref: string;
  /** How much animation: subtle · normal · full */
  strength: (typeof FESTIVAL_STRENGTHS)[number];
  /** Whole site, or the home page only. */
  scope: (typeof FESTIVAL_SCOPES)[number];
}

export type FestivalsConfig = Partial<Record<FestivalId, FestivalSettings>>;

export interface FestivalInfo {
  name: string;
  /** Short title for small screens and the greeting bar. */
  short: string;
  description: string;
  /** What visitors see, for the console. */
  effects: string[];
  greeting: string;
  /** Suggested dates for a given year. */
  dates: (year: number) => { start: string; end: string };
}

const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export const FESTIVALS: Record<FestivalId, FestivalInfo> = {
  christmas: {
    name: "Christmas",
    short: "Merry Christmas",
    description: "Snow, fairy lights and a little magic across the website.",
    effects: [
      "Frost and falling snow through the airplane window on the home page",
      "Santa’s sleigh flies the dotted flight path, leaving sparkles",
      "The departures board flips to GW 2512 · NORTH POLE, then MERRY CHRISTMAS",
      "Journey Pass cards wrapped with a ribbon that unties on hover",
      "Twinkling fairy lights along the menu bar, with a little snow on top",
      "Greeting bar with a countdown to Christmas",
      "Gentle snowfall (home page on Normal, every page on Full)",
    ],
    greeting: "Merry Christmas from all of us at Greenway World Tours",
    dates: (y) => ({ start: ymd(y, 12, 1), end: ymd(y, 12, 26) }),
  },
  newYear: {
    name: "New Year",
    short: "Happy New Year",
    description: "Fireworks, a live countdown to midnight and a celebration when the year turns.",
    effects: [
      "Fireworks over the night sky around the airplane window on the home page",
      "Live countdown to midnight (Sri Lanka time) in the greeting bar",
      "At midnight: a fireworks finale across the screen and HAPPY NEW YEAR",
      "The departures board shows the new year, BOARDING until midnight, then LANDED",
      "Gold lights along the menu bar and a sparkle trail behind the plane",
    ],
    greeting: "Here’s to new journeys together",
    dates: (y) => ({ start: ymd(y, 12, 31), end: ymd(y + 1, 1, 2) }),
  },
};

export const STRENGTH_LABELS: Record<FestivalSettings["strength"], { label: string; hint: string }> = {
  subtle: { label: "Subtle", hint: "Decorations only, no falling snow" },
  normal: { label: "Normal", hint: "Recommended" },
  full: { label: "Full", hint: "Snowfall on every page" },
};

/* ---------------------------------------------------------------- dates */

const COLOMBO_OFFSET_MS = 5.5 * 60 * 60 * 1000; // Sri Lanka is UTC+5:30 all year (no daylight saving)

/** Today's date in Sri Lanka as YYYY-MM-DD. */
export function colomboDate(now: number = Date.now()): string {
  return new Date(now + COLOMBO_OFFSET_MS).toISOString().slice(0, 10);
}

/** Midnight at the start of 1 January `year`, Sri Lanka time, as a timestamp. */
export function newYearMoment(year: number): number {
  return Date.UTC(year, 0, 1) - COLOMBO_OFFSET_MS;
}

/** The year being counted down to (or just celebrated, in early January). */
export function newYearTarget(now: number = Date.now()): { year: number; at: number } {
  const [y, m] = colomboDate(now).split("-").map(Number);
  const year = m === 1 ? y : y + 1;
  return { year, at: newYearMoment(year) };
}

/** Whole days from today (Sri Lanka) to 25 December; negative once it has passed this year. */
export function daysToChristmas(now: number = Date.now()): number {
  const [y, m, d] = colomboDate(now).split("-").map(Number);
  if (m === 1) return -1;
  return Math.round((Date.UTC(y, 11, 25) - Date.UTC(y, m - 1, d)) / 86_400_000);
}

/** Whole days left until midnight on 1 January (Sri Lanka time); 0 on the last day. */
export function daysToNewYear(now: number = Date.now()): number {
  return Math.max(0, Math.floor((newYearTarget(now).at - now) / 86_400_000));
}

export function isValidYmd(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Days from `a` to `b` (YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  const p = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((p(b) - p(a)) / 86_400_000);
}

/** "1 Dec 2026" */
export function formatYmd(v: string): string {
  if (!isValidYmd(v)) return v;
  const [y, m, d] = v.split("-").map(Number);
  return `${d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${y}`;
}

/* ---------------------------------------------------------------- what is live */

/** Built-in settings for each festival: off, with this year's suggested dates filled in. */
export function defaultFestivals(year: number = Number(colomboDate().slice(0, 4))): Record<FestivalId, FestivalSettings> {
  const out = {} as Record<FestivalId, FestivalSettings>;
  for (const id of FESTIVAL_IDS) {
    out[id] = { mode: "off", ...FESTIVALS[id].dates(year), greeting: "", linkLabel: "", linkHref: "", strength: "normal", scope: "site" };
  }
  return out;
}

/** Saved settings merged over the defaults, so festivals added later still have settings. */
export function withDefaults(config: FestivalsConfig | undefined): Record<FestivalId, FestivalSettings> {
  const base = defaultFestivals();
  for (const id of FESTIVAL_IDS) if (config?.[id]) base[id] = config[id]!;
  return base;
}

export type FestivalStatus = "live" | "upcoming" | "ended" | "off";

export function festivalStatus(s: FestivalSettings, today: string): FestivalStatus {
  if (s.mode === "on") return "live";
  if (s.mode === "off") return "off";
  if (today < s.start) return "upcoming";
  if (today > s.end) return "ended";
  return "live";
}

/**
 * The festival showing now: one switched "on" wins; otherwise a scheduled one whose dates include
 * today. Only one can be on at a time and schedules can't overlap (checked when saving).
 */
export function activeFestival(config: FestivalsConfig | undefined, now: number = Date.now()): { id: FestivalId; settings: FestivalSettings } | null {
  if (!config) return null;
  const today = colomboDate(now);
  for (const id of FESTIVAL_IDS) {
    const s = config[id];
    if (s?.mode === "on") return { id, settings: s };
  }
  for (const id of FESTIVAL_IDS) {
    const s = config[id];
    if (s?.mode === "scheduled" && festivalStatus(s, today) === "live") return { id, settings: s };
  }
  return null;
}

export function isFestivalId(v: unknown): v is FestivalId {
  return typeof v === "string" && (FESTIVAL_IDS as readonly string[]).includes(v);
}
