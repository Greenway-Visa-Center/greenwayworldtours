import { seedContactFaqs, seedDestinations, seedExperiences, seedGallery, seedHours, seedServices, seedSite, seedStats, seedTestimonials } from "@/content/seed/site";
import { seedGroup } from "@/content/seed/group";
import { OUTBOUND } from "@/lib/outbound";
import { defaultFestivals } from "@/lib/festivals";
import { defaultLaunch } from "@/lib/launch";
import type { ContentKey, ContentValue } from "./schemas";

/**
 * Built-in content for every editable key. The website shows these until staff save
 * their own version in the console (and whenever the database can't be reached).
 */
export const CONTENT_DEFAULTS: { [K in ContentKey]: ContentValue<K> } = {
  site: seedSite,
  hours: seedHours,
  notifications: { emails: [] },
  system: { retentionMonths: 24 },
  destinations: seedDestinations,
  abroad: Object.entries(OUTBOUND).map(([name, o]) => ({ name, ...o })),
  services: seedServices,
  experiences: seedExperiences,
  testimonials: seedTestimonials,
  gallery: seedGallery as ContentValue<"gallery">,
  stats: seedStats,
  contactFaqs: seedContactFaqs,
  group: seedGroup,
  festivals: defaultFestivals(),
  launch: defaultLaunch(),
};
