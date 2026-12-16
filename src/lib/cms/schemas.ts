import { z } from "zod";
import { REGIONS, TOUR_CATEGORIES } from "@/content/types";
import { LAUNCH_PHASES } from "@/lib/launch";
import { FESTIVAL_IDS, FESTIVAL_MODES, FESTIVAL_SCOPES, FESTIVAL_STRENGTHS, FESTIVALS, daysBetween, formatYmd, isValidYmd } from "@/lib/festivals";

/*
 * Validation for everything staff can edit in the console. Every value is checked here before it's
 * saved (server actions) and again when the website reads it, so a bad row can never break a page:
 * it falls back to the built-in content instead.
 *
 * Shared by server and browser (the console uses the same rules for instant feedback).
 */

/** No control characters (blocks header and log injection); trims whitespace. */
export const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .refine((v) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v), "Contains invalid characters.");
export const required = (max: number, label = "This") => text(max).pipe(z.string().min(1, `${label} is required.`));

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #4C7A55.");
/** Only uploads served by this site (/media/<id>), so no outside image can be injected. */
const mediaUrl = z.string().regex(/^\/media\/[0-9a-f-]{36}$/i, "Invalid image.");
/** Web links: https only (or mailto/tel), never javascript: and friends. */
export const safeHref = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v) || /^(mailto|tel):[^\s]+$/i.test(v), "Use a full https:// link.");
/** Links inside this site, e.g. /tours/classic-cultural */
const internalHref = z.string().trim().max(200).regex(/^\/[a-z0-9\-/?=&%.]*$/i, "Use a path that starts with /.");

export const imageRefSchema = z.object({
  /** Local image slot under public/images (used when nothing is uploaded) */
  slot: z.string().trim().max(120).regex(/^[a-z0-9/_-]*$/i, "Use letters, numbers, / and - only."),
  url: mediaUrl.or(z.literal("")).optional(),
  alt: text(160),
  label: text(60),
  c1: hex,
  c2: hex,
});

const faqSchema = z.object({ q: required(200, "The question"), a: required(1500, "The answer") });

/* ---------- Tours ---------- */

const code = (max: number) => z.string().trim().max(max).regex(/^[A-Z0-9 ·→\-]*$/, "Use capital letters and numbers.");

export const tourSchema = z.object({
  slug: z.string().trim().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens, e.g. classic-cultural."),
  code: code(12).pipe(z.string().min(2, "Add a tour code, e.g. GW 101.")),
  title: required(80, "The title"),
  titleEmphasis: text(80).optional(),
  days: z.number().int().min(1).max(60),
  nights: z.number().int().min(0).max(60),
  category: z.enum(TOUR_CATEGORIES),
  className: text(60),
  from: z.object({ code: code(6), name: text(60) }),
  to: z.object({ code: code(6), name: text(60) }),
  via: text(60),
  regions: z.array(z.enum(REGIONS)).max(REGIONS.length),
  popularity: z.number().int().min(1).max(999),
  summary: text(240),
  description: text(2000),
  overviewHeading: z.object({ text: text(120), emphasis: text(80) }),
  facts: z.object({ boardsAt: text(60), landsAt: text(60), style: text(60) }),
  highlights: z.array(text(120)).max(20),
  itinerary: z
    .array(
      z.object({
        days: z.tuple([z.number().int().min(1).max(60), z.number().int().min(1).max(60)]),
        code: text(40),
        title: required(100, "The day's title"),
        summary: text(800),
        details: z.array(text(300)).max(20),
      }),
    )
    .max(40),
  stops: z
    .array(
      z.object({
        name: required(60, "The stop's name"),
        // Sri Lanka and a little around it
        lon: z.number().min(79).max(82.5),
        lat: z.number().min(5.5).max(10.2),
        step: z.number().int().min(1).max(40),
        hideLabel: z.boolean().optional(),
        side: z.enum(["l", "r"]).optional(),
      }),
    )
    .max(40),
  stays: z.array(z.object({ where: required(80, "The place"), nights: z.number().int().min(0).max(60) })).max(30),
  inclusions: z.array(text(200)).max(30),
  exclusions: z.array(text(200)).max(30),
  faqs: z.array(faqSchema).max(20),
  gallery: z.array(imageRefSchema).max(12),
  priceFrom: z.number().int().min(1).max(100000).nullable(),
  seo: z.object({ title: text(70).optional(), description: text(170).optional() }).optional(),
});

/* ---------- Settings ---------- */

export const siteSchema = z.object({
  name: required(80, "The company name"),
  phoneDisplay: required(30, "The phone number"),
  phoneE164: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, "Use international format, e.g. +94377100170."),
  whatsappNumber: z.string().trim().regex(/^[1-9]\d{6,14}$/, "Digits only with the country code, e.g. 94377100170."),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address.")),
  address: z.array(text(80)).min(1).max(5),
  socials: z.array(z.object({ label: required(30, "The name"), href: safeHref })).max(8),
});

export const hoursSchema = z.array(z.object({ days: required(40, "The days"), hours: required(60, "The hours") })).min(1).max(8);

export const notificationsSchema = z.object({
  /** Who receives new enquiries and contact messages */
  emails: z.array(z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."))).max(10),
});

export const systemSchema = z.object({
  /** Closed enquiries are deleted this many months after they were last updated (privacy). */
  retentionMonths: z.number().int().min(6).max(84),
});

/* ---------- Home page and content lists ---------- */

export const destinationsSchema = z
  .array(
    z.object({
      slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens."),
      name: required(40, "The name"),
      scope: z.enum(["sri-lanka", "world"]),
      tag: text(30),
      coord: text(30),
      bestTime: text(20),
      image: imageRefSchema,
    }),
  )
  .max(30);

export const abroadSchema = z
  .array(
    z.object({
      /** Matches a "world" destination's name */
      name: required(40, "The destination"),
      code: code(4).pipe(z.string().min(3, "Use the 3-letter airport code.")),
      city: required(40, "The city"),
      blurb: text(240),
      flight: text(40),
      /** Value for /plan-your-trip?dest= */
      plan: required(40, "The trip planner value"),
      arrange: text(80),
    }),
  )
  .max(20);

export const servicesSchema = z.array(z.object({ icon: z.string().regex(/^[a-z_]{2,40}$/), title: required(60, "The title"), description: text(300) })).max(12);

export const experiencesSchema = z.array(z.object({ name: required(40, "The name"), where: text(40), image: imageRefSchema })).max(12);

export const testimonialsSchema = z
  .array(
    z.object({
      name: required(80, "The name"),
      country: text(40),
      countryCode: z.string().trim().regex(/^[A-Z]{2}$/, "Two capital letters, e.g. GB."),
      tour: text(60),
      date: text(10),
      quote: required(400, "The quote"),
      rating: z.number().int().min(1).max(5),
      image: imageRefSchema,
      sample: z.boolean().optional(),
    }),
  )
  .max(20);

export const gallerySchema = z
  .array(z.object({ caption: text(60), aspect: z.enum(["1/1", "4/5", "3/4", "5/4", "4/3", "16/9"]), image: imageRefSchema }))
  .max(16);

export const statsSchema = z
  .array(
    z.object({
      flight: text(10),
      label: required(40, "The label"),
      value: z.string().trim().regex(/^\d{1,6}$/, "Digits only."),
      status: z.enum(["ON TIME", "BOARDING", "LANDED"]),
      sample: z.boolean().optional(),
    }),
  )
  .max(6);

export const contactFaqsSchema = z.array(faqSchema).max(20);

export const groupSchema = z.object({
  founded: z.number().int().min(1900).max(2100),
  chairman: z.object({ name: required(80, "The name"), role: text(80), quote: text(400) }),
  companies: z
    .array(
      z.object({
        slug: z.string().trim().min(2).max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        name: required(80, "The name"),
        kind: text(60),
        since: text(30).optional(),
        summary: text(600),
        highlights: z.array(text(160)).max(8),
        link: z.object({ href: safeHref.or(internalHref), label: text(60), external: z.boolean() }).optional(),
        current: z.boolean().optional(),
        tint: hex,
      }),
    )
    .max(20),
  milestones: z.array(z.object({ when: required(20, "The year"), title: required(100, "The title"), text: text(400) })).max(20),
});

/* ---------- Festival themes (Admin → Festivals) ---------- */

const ymdDate = z.string().trim().refine(isValidYmd, "Choose a date.");

const festivalSchema = z
  .object({
    mode: z.enum(FESTIVAL_MODES),
    start: ymdDate,
    end: ymdDate,
    greeting: text(120),
    linkLabel: text(40),
    linkHref: z.union([safeHref, internalHref], { error: "Use a page on this site (starting with /) or a full https:// link." }),
    strength: z.enum(FESTIVAL_STRENGTHS),
    scope: z.enum(FESTIVAL_SCOPES),
  })
  .superRefine((f, ctx) => {
    if (f.linkHref && !f.linkLabel) ctx.addIssue({ code: "custom", path: ["linkLabel"], message: "Add the link text, e.g. See festive offers." });
    if (f.linkLabel && !f.linkHref) ctx.addIssue({ code: "custom", path: ["linkHref"], message: "Add where the link goes, e.g. /tours." });
    if (f.mode === "scheduled" && isValidYmd(f.start) && isValidYmd(f.end)) {
      const days = daysBetween(f.start, f.end);
      if (days < 0) ctx.addIssue({ code: "custom", path: ["end"], message: "The last day must be on or after the first day." });
      else if (days > 92) ctx.addIssue({ code: "custom", path: ["end"], message: "A theme can run for up to 3 months." });
    }
  });

export const festivalsSchema = z
  .object(Object.fromEntries(FESTIVAL_IDS.map((id) => [id, festivalSchema.optional()])) as Record<(typeof FESTIVAL_IDS)[number], z.ZodOptional<typeof festivalSchema>>)
  .superRefine((all, ctx) => {
    const entries = FESTIVAL_IDS.flatMap((id) => (all[id] ? [[id, all[id]!] as const] : []));
    const on = entries.filter(([, f]) => f.mode === "on");
    for (const [id] of on.slice(1)) {
      ctx.addIssue({ code: "custom", path: [id, "mode"], message: `Only one theme can be on at a time. Switch ${FESTIVALS[on[0][0]].name} off first.` });
    }
    // Scheduled themes can't overlap, so it's always clear which one is showing.
    const sched = entries.filter(([, f]) => f.mode === "scheduled" && isValidYmd(f.start) && isValidYmd(f.end));
    for (let i = 0; i < sched.length; i++) {
      for (let j = i + 1; j < sched.length; j++) {
        const [a, fa] = sched[i];
        const [b, fb] = sched[j];
        if (fa.start <= fb.end && fb.start <= fa.end) {
          ctx.addIssue({ code: "custom", path: [b, "start"], message: `Overlaps ${FESTIVALS[a].name} (${formatYmd(fa.start)} – ${formatYmd(fa.end)}). Only one theme can show at a time.` });
        }
      }
    }
  });

/* ---------- Website launch (Admin → Launch) ---------- */

export const launchSchema = z.object({
  phase: z.enum(LAUNCH_PHASES),
  launchedAt: z.iso.datetime().nullable(),
  rehearsal: z.iso.datetime().nullable(),
  openingDate: ymdDate,
});

/** Every key stored in the site_content table, with its schema. */
export const CONTENT_SCHEMAS = {
  site: siteSchema,
  hours: hoursSchema,
  notifications: notificationsSchema,
  system: systemSchema,
  destinations: destinationsSchema,
  abroad: abroadSchema,
  services: servicesSchema,
  experiences: experiencesSchema,
  testimonials: testimonialsSchema,
  gallery: gallerySchema,
  stats: statsSchema,
  contactFaqs: contactFaqsSchema,
  group: groupSchema,
  festivals: festivalsSchema,
  launch: launchSchema,
} as const;

export type ContentKey = keyof typeof CONTENT_SCHEMAS;
export type ContentValue<K extends ContentKey> = z.infer<(typeof CONTENT_SCHEMAS)[K]>;

export function isContentKey(v: unknown): v is ContentKey {
  return typeof v === "string" && Object.hasOwn(CONTENT_SCHEMAS, v);
}
