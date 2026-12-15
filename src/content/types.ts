/**
 * Domain types for all site content.
 *
 * These are deliberately independent of storage. The database (or any future CMS)
 * is mapped into these shapes inside `src/lib/content/`, so components never
 * know where content came from. Swapping CMS = writing a new adapter.
 */

/** A picture slot. `slot` is a path under /public/images without extension. */
export interface ImageRef {
  /** Local image slot, e.g. "tours/classic/1" → /public/images/tours/classic/1.jpg */
  slot: string;
  /** Resolved CMS image URL (takes priority over the local slot when present). */
  url?: string;
  /** Accessible description of the photo. */
  alt: string;
  /** Short caption shown on the placeholder until a real photo is added. */
  label: string;
  /** Placeholder gradient colours. */
  c1: string;
  c2: string;
}

export type TourCategory = "Culture" | "Romantic" | "Spiritual" | "Nature" | "Discovery";
export const TOUR_CATEGORIES: TourCategory[] = ["Culture", "Romantic", "Spiritual", "Nature", "Discovery"];

export type Region =
  | "Cultural Triangle"
  | "Hill Country"
  | "South Coast"
  | "East Coast"
  | "North"
  | "Wildlife Parks";
export const REGIONS: Region[] = ["Cultural Triangle", "Hill Country", "South Coast", "East Coast", "North", "Wildlife Parks"];

export type HotelClass = "Comfort" | "Superior" | "Luxury";
export const HOTEL_CLASSES: HotelClass[] = ["Comfort", "Superior", "Luxury"];

export interface Airport {
  /** 3–5 letter "airport" code shown on boarding passes, e.g. CMB. */
  code: string;
  name: string;
}

/** One entry of the day-by-day itinerary (may span several days). */
export interface ItineraryStep {
  /** First and last day covered, e.g. [3, 4]. */
  days: [number, number];
  /** Route shown on the itinerary card, e.g. "Sigiriya → Kandy". */
  code: string;
  title: string;
  /** One short paragraph describing the day(s). */
  summary: string;
  /** Detailed activity list. */
  details: string[];
}

/** A pin on the itinerary route map. */
export interface RouteStop {
  name: string;
  lon: number;
  lat: number;
  /** 1-based index of the itinerary step this stop belongs to. */
  step: number;
  /** Hide the text label (for stops very close to another). */
  hideLabel?: boolean;
  /** Which side of the pin the label sits. */
  side?: "l" | "r";
}

export interface Stay {
  where: string;
  nights: number;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Tour {
  slug: string;
  /** Flight-style tour code, e.g. "GW 101". */
  code: string;
  title: string;
  /** Word(s) of the title set in italic lime on the tour hero. */
  titleEmphasis?: string;
  days: number;
  nights: number;
  category: TourCategory;
  /** Display class, e.g. "Culture & Adventure". */
  className: string;
  from: Airport;
  to: Airport;
  /** Stops on the way, full names separated by ·, e.g. "Sigiriya · Kandy · Ella" (old codes are expanded by src/lib/places.ts). */
  via: string;
  regions: Region[];
  /** Lower = more popular (used for "Popular" sort). */
  popularity: number;
  /** One-line description for cards. */
  summary: string;
  /** Overview paragraph on the tour page. */
  description: string;
  overviewHeading: { text: string; emphasis: string };
  facts: { boardsAt: string; landsAt: string; style: string };
  highlights: string[];
  itinerary: ItineraryStep[];
  stops: RouteStop[];
  stays: Stay[];
  inclusions: string[];
  exclusions: string[];
  faqs: Faq[];
  gallery: ImageRef[];
  /** Price per person in USD, or null when not yet published. */
  priceFrom: number | null;
  seo?: { title?: string; description?: string };
}

export interface Destination {
  slug: string;
  name: string;
  scope: "sri-lanka" | "world";
  /** Tag shown on the card, e.g. "SRI LANKA" or "WORLD · MLE". */
  tag: string;
  coord: string;
  bestTime: string;
  image: ImageRef;
}

export interface Service {
  icon: string;
  title: string;
  description: string;
}

export interface Experience {
  name: string;
  where: string;
  image: ImageRef;
}

export interface Testimonial {
  name: string;
  country: string;
  countryCode: string;
  tour: string;
  /** Display date, e.g. "03·2026". */
  date: string;
  quote: string;
  rating: number;
  image: ImageRef;
  /** True for sample content that must be replaced before launch. */
  sample?: boolean;
}

export interface GalleryItem {
  caption: string;
  aspect: string;
  image: ImageRef;
}

export interface Stat {
  flight: string;
  label: string;
  value: string;
  status: "ON TIME" | "BOARDING" | "LANDED";
  sample?: boolean;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteSettings {
  name: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  email: string;
  /** Office address lines (placeholder until confirmed). */
  address: string[];
  socials: SocialLink[];
}
