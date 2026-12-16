import { REGIONS, TOUR_CATEGORIES } from "@/content/types";
import type { ContentKey } from "@/lib/cms/schemas";
import type { FieldDef } from "./FormBuilder";

/*
 * What staff can edit, field by field. The rules (lengths, formats) live in src/lib/cms/schemas.ts
 * and are checked on the server; these describe the form.
 */

type Item = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

const imageNew = (slot: string, label = "") => ({ slot, url: "", alt: label, label, c1: "#C9D8B4", c2: "#4C7A55" });

const faqFields: FieldDef[] = [
  { kind: "text", name: "q", label: "Question", max: 200, wide: true },
  { kind: "textarea", name: "a", label: "Answer", max: 1500, rows: 3 },
];

export const CONTENT_FORMS: Record<ContentKey, { title: string; code: string; description: string; fields: FieldDef[] }> = {
  // Edited on its own page (Admin → Festivals, src/components/admin/FestivalManager.tsx), not with the form builder
  festivals: { title: "Festival themes", code: "FESTIVALS", description: "", fields: [] },
  // Edited on its own page (Admin → Launch)
  launch: { title: "Website launch", code: "LAUNCH", description: "", fields: [] },
  site: {
    code: "CONTACT",
    title: "Contact details",
    description: "Shown in the header, footer, contact page and WhatsApp buttons across the site.",
    fields: [
      { kind: "text", name: "name", label: "Company name", max: 80 },
      { kind: "text", name: "email", label: "Public email address", max: 254 },
      { kind: "text", name: "phoneDisplay", label: "Phone number (as shown)", max: 30, placeholder: "+94 37 7 100 170" },
      { kind: "text", name: "phoneE164", label: "Phone number for the call button", max: 16, mono: true, hint: "International format, no spaces: +94377100170" },
      { kind: "text", name: "whatsappNumber", label: "WhatsApp number", max: 15, mono: true, hint: "Digits only with the country code: 94377100170" },
      { kind: "strings", name: "address", label: "Office address", itemLabel: "Line", max: 80, hint: "One line each, e.g. street, town, country." },
      {
        kind: "list",
        name: "socials",
        label: "Social media links",
        max: 8,
        hint: "Links left empty are hidden on the website.",
        itemTitle: (i) => str(i.label),
        newItem: () => ({ label: "", href: "" }),
        fields: [
          { kind: "text", name: "label", label: "Name", max: 30, placeholder: "Instagram" },
          { kind: "text", name: "href", label: "Link", max: 500, placeholder: "https://instagram.com/…" },
        ],
      },
    ],
  },
  hours: {
    code: "OFFICE HOURS",
    title: "Opening hours",
    description: "Shown on the contact and About pages (Sri Lanka time).",
    fields: [],
  },
  notifications: {
    code: "ALERTS",
    title: "Who gets new enquiries",
    description: "Every new trip request and contact message is emailed to these addresses. Staff can press Reply to answer the traveller directly.",
    fields: [{ kind: "strings", name: "emails", label: "Email addresses", itemLabel: "Address", max: 254, placeholder: "marketing@greenwayworldtours.lk" }],
  },
  system: {
    code: "PRIVACY",
    title: "Data retention",
    description: "Closed enquiries are deleted automatically this many months after they were last updated. Open enquiries are never deleted automatically.",
    fields: [{ kind: "number", name: "retentionMonths", label: "Keep closed enquiries for (months)", min: 6, max: 84 }],
  },
  destinations: {
    code: "DESTINATIONS",
    title: "Destinations",
    description: "The globe on the home page. Sri Lanka regions and countries abroad.",
    fields: [],
  },
  abroad: {
    code: "TRIPS ABROAD",
    title: "Trips abroad",
    description: "Boarding passes in “Travelling from Sri Lanka” and the globe’s cards. The name must match a “World” destination.",
    fields: [],
  },
  services: { code: "SERVICES", title: "Services", description: "The services grid on the home page and footer.", fields: [] },
  experiences: { code: "EXPERIENCES", title: "Experiences", description: "The photo mosaic on the home page.", fields: [] },
  testimonials: {
    code: "STORIES",
    title: "Traveller stories",
    description: "Reviews on the home page. Only publish real reviews you have permission to use.",
    fields: [],
  },
  gallery: { code: "GALLERY", title: "Gallery", description: "The postcard gallery on the home page.", fields: [] },
  stats: { code: "BY THE NUMBERS", title: "Departures board", description: "The four numbers on the home page's departures board.", fields: [] },
  contactFaqs: { code: "FAQ", title: "Contact page questions", description: "Questions and answers at the bottom of the contact page.", fields: [] },
  group: {
    code: "GREENWAY GROUP",
    title: "Our Group",
    description: "The Our Group page and the group parts of the About page.",
    fields: [],
  },
};

/** Lists are edited as { items: [...] } so every form has the same shape. */
export const LIST_FIELDS: Partial<Record<ContentKey, FieldDef>> = {
  hours: {
    kind: "list",
    name: "items",
    label: "Rows",
    max: 8,
    itemTitle: (i) => `${str(i.days)} · ${str(i.hours)}`,
    newItem: () => ({ days: "", hours: "" }),
    fields: [
      { kind: "text", name: "days", label: "Days", max: 40, placeholder: "Mon – Fri" },
      { kind: "text", name: "hours", label: "Hours", max: 60, placeholder: "09:00 – 18:00" },
    ],
  },
  destinations: {
    kind: "list",
    name: "items",
    label: "Destinations",
    max: 30,
    itemTitle: (i) => `${str(i.name)} · ${i.scope === "world" ? "World" : "Sri Lanka"}`,
    newItem: () => ({ slug: "", name: "", scope: "sri-lanka", tag: "SRI LANKA", coord: "", bestTime: "", image: imageNew("destinations/new") }),
    fields: [
      { kind: "text", name: "name", label: "Name", max: 40 },
      { kind: "text", name: "slug", label: "Short id", max: 60, mono: true, hint: "Lowercase with hyphens, e.g. hill-country" },
      { kind: "select", name: "scope", label: "Where", options: [{ value: "sri-lanka", label: "Sri Lanka" }, { value: "world", label: "World (trip abroad)" }] },
      { kind: "text", name: "tag", label: "Tag", max: 30, mono: true, placeholder: "WORLD · MLE" },
      { kind: "text", name: "coord", label: "Coordinates (as shown)", max: 30, mono: true, placeholder: "04°10′N 73°30′E" },
      { kind: "text", name: "bestTime", label: "Best time", max: 20, mono: true, placeholder: "NOV–APR" },
      { kind: "image", name: "image", label: "Photo" },
    ],
  },
  abroad: {
    kind: "list",
    name: "items",
    label: "Trips abroad",
    max: 20,
    itemTitle: (i) => `${str(i.name)} · CMB → ${str(i.code)}`,
    newItem: () => ({ name: "", code: "", city: "", blurb: "", flight: "", plan: "", arrange: "Flights · Hotels · Visa" }),
    fields: [
      { kind: "text", name: "name", label: "Destination", max: 40, hint: "Same as the World destination's name" },
      { kind: "text", name: "code", label: "Airport code", max: 4, mono: true, placeholder: "MLE" },
      { kind: "text", name: "city", label: "Arrival city", max: 40 },
      { kind: "text", name: "flight", label: "Flight time from Colombo", max: 40, placeholder: "~1h 20m" },
      { kind: "text", name: "plan", label: "Trip planner destination", max: 40, hint: "Opens Plan Your Trip with this destination" },
      { kind: "text", name: "arrange", label: "What we arrange", max: 80 },
      { kind: "textarea", name: "blurb", label: "Short description", max: 240, rows: 2 },
    ],
  },
  services: {
    kind: "list",
    name: "items",
    label: "Services",
    max: 12,
    itemTitle: (i) => str(i.title),
    newItem: () => ({ icon: "flight", title: "", description: "" }),
    fields: [
      { kind: "text", name: "title", label: "Title", max: 60 },
      {
        kind: "select",
        name: "icon",
        label: "Icon",
        options: ["flight", "hotel", "route", "airport_shuttle", "badge", "groups", "luggage", "beach_access", "hiking", "temple_buddhist", "forest", "public", "confirmation_number", "verified"],
      },
      { kind: "textarea", name: "description", label: "Description", max: 300, rows: 2 },
    ],
  },
  experiences: {
    kind: "list",
    name: "items",
    label: "Experiences",
    max: 12,
    itemTitle: (i) => str(i.name),
    newItem: () => ({ name: "", where: "", image: imageNew("experiences/new") }),
    fields: [
      { kind: "text", name: "name", label: "Name", max: 40 },
      { kind: "text", name: "where", label: "Where (as shown)", max: 40, mono: true, placeholder: "YALA · UDAWALAWE" },
      { kind: "image", name: "image", label: "Photo" },
    ],
  },
  testimonials: {
    kind: "list",
    name: "items",
    label: "Stories",
    max: 20,
    itemTitle: (i) => `${str(i.name)}${i.sample ? " · SAMPLE" : ""}`,
    newItem: () => ({ name: "", country: "", countryCode: "", tour: "", date: "", quote: "", rating: 5, image: imageNew("stories/new"), sample: false }),
    fields: [
      { kind: "text", name: "name", label: "Name(s)", max: 80 },
      { kind: "text", name: "country", label: "Country (as shown)", max: 40, placeholder: "UNITED KINGDOM" },
      { kind: "text", name: "countryCode", label: "Country code", max: 2, mono: true, placeholder: "GB" },
      { kind: "text", name: "tour", label: "Tour (as shown)", max: 60, placeholder: "CLASSIC & CULTURAL" },
      { kind: "text", name: "date", label: "Date", max: 10, mono: true, placeholder: "03·2026" },
      { kind: "number", name: "rating", label: "Stars", min: 1, max: 5 },
      { kind: "textarea", name: "quote", label: "Quote", max: 400, rows: 3 },
      { kind: "image", name: "image", label: "Photo" },
      { kind: "checkbox", name: "sample", label: "Sample (not a real review)", hint: "Shows a “sample” note on the website. Replace samples before launch." },
    ],
  },
  gallery: {
    kind: "list",
    name: "items",
    label: "Postcards",
    max: 16,
    itemTitle: (i) => str(i.caption),
    newItem: () => ({ caption: "", aspect: "4/5", image: imageNew("gallery/new") }),
    fields: [
      { kind: "text", name: "caption", label: "Caption", max: 60 },
      { kind: "select", name: "aspect", label: "Shape", options: [{ value: "4/5", label: "Tall (4:5)" }, { value: "3/4", label: "Tall (3:4)" }, { value: "1/1", label: "Square" }, { value: "5/4", label: "Wide (5:4)" }, { value: "4/3", label: "Wide (4:3)" }, { value: "16/9", label: "Panorama (16:9)" }] },
      { kind: "image", name: "image", label: "Photo" },
    ],
  },
  stats: {
    kind: "list",
    name: "items",
    label: "Rows",
    max: 6,
    itemTitle: (i) => `${str(i.flight)} · ${str(i.label)} · ${str(i.value)}`,
    newItem: () => ({ flight: "GW 000", label: "", value: "0", status: "ON TIME", sample: false }),
    fields: [
      { kind: "text", name: "label", label: "Label", max: 40 },
      { kind: "text", name: "value", label: "Number", max: 6, mono: true },
      { kind: "text", name: "flight", label: "Flight code", max: 10, mono: true, placeholder: "GW 011" },
      { kind: "select", name: "status", label: "Status light", options: ["ON TIME", "BOARDING", "LANDED"] },
      { kind: "checkbox", name: "sample", label: "Sample number (not confirmed)" },
    ],
  },
  contactFaqs: {
    kind: "list",
    name: "items",
    label: "Questions",
    max: 20,
    itemTitle: (i) => str(i.q),
    newItem: () => ({ q: "", a: "" }),
    fields: faqFields,
  },
};

/** Our Group is one object with lists inside. */
export const GROUP_FIELDS: FieldDef[] = [
  { kind: "number", name: "founded", label: "Year the group was founded", min: 1900, max: 2100 },
  {
    kind: "object",
    name: "chairman",
    label: "Chairman's message",
    fields: [
      { kind: "text", name: "name", label: "Name", max: 80 },
      { kind: "text", name: "role", label: "Title", max: 80 },
      { kind: "textarea", name: "quote", label: "Quote", max: 400, rows: 3 },
    ],
  },
  {
    kind: "list",
    name: "companies",
    label: "Companies",
    max: 20,
    hint: "Logos come from public/images/group/logos/<short id>.png. Until one is added, the initials are shown.",
    itemTitle: (i) => `${str(i.name)}${i.current ? " · THIS WEBSITE" : ""}`,
    newItem: () => ({ slug: "", name: "", kind: "", since: "", summary: "", highlights: [], tint: "#1F4537", current: false }),
    fields: [
      { kind: "text", name: "name", label: "Name", max: 80 },
      { kind: "text", name: "slug", label: "Short id", max: 40, mono: true, hint: "Lowercase with hyphens; also the logo file name" },
      { kind: "text", name: "kind", label: "What it is", max: 60, placeholder: "Land & homes" },
      { kind: "text", name: "since", label: "Since (as shown)", max: 30, placeholder: "Since 2007" },
      { kind: "textarea", name: "summary", label: "Summary", max: 600, rows: 3 },
      { kind: "strings", name: "highlights", label: "Highlights", itemLabel: "Highlight", max: 160 },
      {
        kind: "object",
        name: "link",
        label: "Link",
        hint: "Leave the address empty for no link.",
        fields: [
          { kind: "text", name: "href", label: "Address", max: 500, placeholder: "https://… or /tours" },
          { kind: "text", name: "label", label: "Link text", max: 60 },
          { kind: "checkbox", name: "external", label: "Opens another website" },
        ],
      },
      { kind: "color", name: "tint", label: "Tile colour (until there's a logo)" },
      { kind: "checkbox", name: "current", label: "This is Greenway World Tours" },
    ],
  },
  {
    kind: "list",
    name: "milestones",
    label: "Milestones",
    max: 20,
    itemTitle: (i) => `${str(i.when)} · ${str(i.title)}`,
    newItem: () => ({ when: "", title: "", text: "" }),
    fields: [
      { kind: "text", name: "when", label: "Year", max: 20 },
      { kind: "text", name: "title", label: "Title", max: 100 },
      { kind: "textarea", name: "text", label: "Text", max: 400, rows: 2 },
    ],
  },
];

/* ---------- Tours ---------- */

export const TOUR_SECTIONS: { id: string; label: string; fields: FieldDef[] }[] = [
  {
    id: "main",
    label: "Basics",
    fields: [
      { kind: "text", name: "title", label: "Title", max: 80 },
      { kind: "text", name: "titleEmphasis", label: "Words in italic (from the title)", max: 80, hint: "e.g. “Cultural” in “Classic & Cultural Tour”" },
      { kind: "text", name: "slug", label: "Web address", max: 60, mono: true, hint: "/tours/<this>. Lowercase words joined by hyphens." },
      { kind: "text", name: "code", label: "Tour code", max: 12, mono: true, placeholder: "GW 101" },
      { kind: "number", name: "days", label: "Days", min: 1, max: 60 },
      { kind: "number", name: "nights", label: "Nights", min: 0, max: 60 },
      { kind: "number", name: "priceFrom", label: "Price from (USD per person)", min: 1, max: 100000, nullable: true, placeholder: "Not published", hint: "Leave empty to show “From USD —”." },
      { kind: "number", name: "popularity", label: "Popularity (1 = most popular)", min: 1, max: 999, hint: "Used for the “Popular” sort." },
      { kind: "select", name: "category", label: "Category", options: TOUR_CATEGORIES },
      { kind: "text", name: "className", label: "Class (as shown on the pass)", max: 60, placeholder: "Culture & Adventure" },
      { kind: "multiselect", name: "regions", label: "Regions", options: REGIONS },
      { kind: "textarea", name: "summary", label: "Card summary", max: 240, rows: 2, hint: "One or two lines for the tour cards." },
    ],
  },
  {
    id: "overview",
    label: "Overview",
    fields: [
      {
        kind: "object",
        name: "overviewHeading",
        label: "Overview heading",
        fields: [
          { kind: "text", name: "text", label: "Heading", max: 120 },
          { kind: "text", name: "emphasis", label: "Italic ending", max: 80 },
        ],
      },
      { kind: "textarea", name: "description", label: "Overview", max: 2000, rows: 6 },
      { kind: "strings", name: "highlights", label: "Highlights", itemLabel: "Highlight", max: 120 },
      {
        kind: "object",
        name: "from",
        label: "Journey pass: start",
        fields: [
          { kind: "text", name: "name", label: "Place", max: 60, hint: "Full name, shown on the journey pass, e.g. Kandy." },
          { kind: "text", name: "code", label: "Short code (internal)", max: 6, mono: true, placeholder: "KDY", hint: "Not shown on the website." },
        ],
      },
      {
        kind: "object",
        name: "to",
        label: "Journey pass: finish",
        fields: [
          { kind: "text", name: "name", label: "Place", max: 60, hint: "Full name, shown on the journey pass, e.g. Kandy." },
          { kind: "text", name: "code", label: "Short code (internal)", max: 6, mono: true, placeholder: "KDY", hint: "Not shown on the website." },
        ],
      },
      { kind: "text", name: "via", label: "Stops on the way", max: 60, placeholder: "Sigiriya · Kandy · Ella", hint: "Full place names separated by · (shown on the journey pass)." },
      {
        kind: "object",
        name: "facts",
        label: "Key facts",
        columns: 2,
        fields: [
          { kind: "text", name: "boardsAt", label: "Starts at", max: 60 },
          { kind: "text", name: "landsAt", label: "Ends at", max: 60 },
          { kind: "text", name: "style", label: "Style", max: 60 },
        ],
      },
    ],
  },
  {
    id: "itinerary",
    label: "Day by day",
    fields: [
      {
        kind: "list",
        name: "itinerary",
        label: "Days",
        max: 40,
        hint: "Each entry can cover one day or several (e.g. days 3 to 4).",
        itemTitle: (i) => {
          const d = Array.isArray(i.days) ? (i.days as number[]) : [1, 1];
          return `Day ${d[0] === d[1] ? d[0] : `${d[0]}–${d[1]}`} · ${str(i.title)}`;
        },
        newItem: () => ({ days: [1, 1], code: "", title: "", summary: "", details: [] }),
        fields: [
          { kind: "range", name: "days", label: "Days", labels: ["First day", "Last day"] },
          { kind: "text", name: "code", label: "Route", max: 40, placeholder: "Sigiriya → Kandy", hint: "Full place names, e.g. Sigiriya → Kandy." },
          { kind: "text", name: "title", label: "Title", max: 100, wide: true },
          { kind: "textarea", name: "summary", label: "Summary", max: 800, rows: 3 },
          { kind: "strings", name: "details", label: "Activities", itemLabel: "Activity", max: 300 },
        ],
      },
    ],
  },
  {
    id: "map",
    label: "Route map",
    fields: [
      {
        kind: "list",
        name: "stops",
        label: "Stops",
        max: 40,
        hint: "Pins on the Sri Lanka map, in travel order. Find coordinates by right-clicking a place in Google Maps.",
        itemTitle: (i) => `${str(i.name)} · day entry ${i.step ?? "?"}`,
        newItem: () => ({ name: "", lat: 7.29, lon: 80.63, step: 1, side: "r" }),
        fields: [
          { kind: "text", name: "name", label: "Place", max: 60 },
          { kind: "number", name: "step", label: "Day entry number", min: 1, max: 40, hint: "Which entry in “Day by day” (1 = first)." },
          { kind: "number", name: "lat", label: "Latitude", min: 5.5, max: 10.2, step: 0.0001 },
          { kind: "number", name: "lon", label: "Longitude", min: 79, max: 82.5, step: 0.0001 },
          { kind: "select", name: "side", label: "Label side", options: [{ value: "r", label: "Right" }, { value: "l", label: "Left" }] },
          { kind: "checkbox", name: "hideLabel", label: "Hide the label", hint: "For stops very close to another." },
        ],
      },
    ],
  },
  {
    id: "details",
    label: "Stays & inclusions",
    fields: [
      {
        kind: "list",
        name: "stays",
        label: "Overnight stops",
        max: 30,
        itemTitle: (i) => `${str(i.where)} · ${i.nights ?? 0} night(s)`,
        newItem: () => ({ where: "", nights: 1 }),
        fields: [
          { kind: "text", name: "where", label: "Place", max: 80 },
          { kind: "number", name: "nights", label: "Nights", min: 0, max: 60 },
        ],
      },
      { kind: "strings", name: "inclusions", label: "Included", itemLabel: "Item", max: 200 },
      { kind: "strings", name: "exclusions", label: "Not included", itemLabel: "Item", max: 200 },
      { kind: "list", name: "faqs", label: "Questions", max: 20, itemTitle: (i) => str(i.q), newItem: () => ({ q: "", a: "" }), fields: faqFields },
    ],
  },
  {
    id: "photos",
    label: "Photos",
    fields: [
      {
        kind: "list",
        name: "gallery",
        label: "Photos",
        max: 12,
        hint: "The first photo is the tour's main image (cards and sharing).",
        // Edited as { image } wrappers (see TourEditor) so each photo gets the image field
        itemTitle: (i) => {
          const img = (i.image ?? {}) as Item;
          return str(img.label) || str(img.alt) || "Photo";
        },
        newItem: () => ({ image: imageNew("tours/new") }),
        columns: 1,
        fields: [{ kind: "image", name: "image", label: "Photo" }],
      },
    ],
  },
  {
    id: "seo",
    label: "Search & sharing",
    fields: [
      {
        kind: "object",
        name: "seo",
        label: "Google and social media",
        hint: "Optional. Leave empty to use the title and card summary.",
        columns: 1,
        fields: [
          { kind: "text", name: "title", label: "Page title", max: 70 },
          { kind: "textarea", name: "description", label: "Description", max: 170, rows: 2 },
        ],
      },
    ],
  },
];

