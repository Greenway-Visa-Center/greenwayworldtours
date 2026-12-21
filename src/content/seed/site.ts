import type {
  Destination,
  Experience,
  Faq,
  GalleryItem,
  Service,
  SiteSettings,
  Stat,
  Testimonial,
} from "../types";

/**
 * Seed content for the home page and site-wide settings. Items flagged
 * `sample: true` are placeholders from the design and show a visible
 * "sample" note until replaced with verified content.
 */

export const seedSite: SiteSettings = {
  name: "Greenway World Tours",
  phoneDisplay: "+94 37 7 100 170",
  phoneE164: "+94377100170",
  whatsappNumber: "94377100170",
  email: "marketing@greenwayworldtours.lk",
  address: ["No 67, Colombo Road", "Kurunegala", "Sri Lanka"],
  // [Placeholder] Add real profile URLs. Links with href "" are hidden.
  socials: [
    { label: "Facebook", href: "" },
    { label: "Instagram", href: "" },
    { label: "TikTok", href: "" },
    { label: "YouTube", href: "" },
  ],
};

const img = (slot: string, label: string, c1: string, c2: string) => ({
  slot,
  label,
  alt: label,
  c1,
  c2,
});

export const seedDestinations: Destination[] = [
  {
    slug: "cultural-triangle",
    name: "Cultural Triangle",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "07°57′N 80°45′E",
    bestTime: "JAN–SEP",
    image: img(
      "destinations/cultural-triangle",
      "Sigiriya from the air",
      "#C58B57",
      "#2E5A45",
    ),
  },
  {
    slug: "hill-country",
    name: "Hill Country",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "06°58′N 80°46′E",
    bestTime: "JAN–APR",
    image: img(
      "destinations/hill-country",
      "Tea estates",
      "#7FA08A",
      "#1F4537",
    ),
  },
  {
    slug: "south-coast",
    name: "South Coast",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "06°01′N 80°13′E",
    bestTime: "NOV–APR",
    image: img(
      "destinations/south-coast",
      "South coast from above",
      "#D9A86A",
      "#1F6F78",
    ),
  },
  {
    slug: "east-coast",
    name: "East Coast",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "08°35′N 81°13′E",
    bestTime: "MAY–SEP",
    image: img(
      "destinations/east-coast",
      "Pigeon Island",
      "#5FA3A3",
      "#17352D",
    ),
  },
  {
    slug: "north",
    name: "North · Jaffna",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "09°40′N 80°01′E",
    bestTime: "JAN–SEP",
    image: img("destinations/north", "Nallur Kovil", "#E0A15A", "#3A2E22"),
  },
  {
    slug: "wildlife-parks",
    name: "Wildlife Parks",
    scope: "sri-lanka",
    tag: "SRI LANKA",
    coord: "06°22′N 81°31′E",
    bestTime: "FEB–JUL",
    image: img(
      "destinations/wildlife-parks",
      "Leopard, Yala",
      "#A7894F",
      "#24402F",
    ),
  },
  {
    slug: "maldives",
    name: "Maldives",
    scope: "world",
    tag: "WORLD · MLE",
    coord: "04°10′N 73°30′E",
    bestTime: "NOV–APR",
    image: img(
      "destinations/maldives",
      "Overwater villas",
      "#7CC4C0",
      "#1F6F78",
    ),
  },
  {
    slug: "india",
    name: "India",
    scope: "world",
    tag: "WORLD · DEL",
    coord: "28°36′N 77°12′E",
    bestTime: "OCT–MAR",
    image: img(
      "destinations/india",
      "Hawa Mahal, Jaipur",
      "#E2A55E",
      "#7A3B2A",
    ),
  },
  {
    slug: "dubai",
    name: "Dubai",
    scope: "world",
    tag: "WORLD · DXB",
    coord: "25°12′N 55°16′E",
    bestTime: "NOV–MAR",
    image: img("destinations/dubai", "Desert at dusk", "#F0B86E", "#5A3E2B"),
  },
  {
    slug: "thailand",
    name: "Thailand",
    scope: "world",
    tag: "WORLD · BKK",
    coord: "13°45′N 100°30′E",
    bestTime: "NOV–FEB",
    image: img(
      "destinations/thailand",
      "Bangkok at dusk",
      "#6FB7A8",
      "#2A4F3D",
    ),
  },
  {
    slug: "singapore",
    name: "Singapore",
    scope: "world",
    tag: "WORLD · SIN",
    coord: "01°21′N 103°49′E",
    bestTime: "FEB–APR",
    image: img(
      "destinations/singapore",
      "Gardens by night",
      "#4F8F8F",
      "#0E2A2A",
    ),
  },
];

export const seedServices: Service[] = [
  {
    icon: "flight",
    title: "Flight Tickets",
    description:
      "Best-value fares to and from Sri Lanka, with real people handling changes, seats and baggage.",
  },
  {
    icon: "hotel",
    title: "Hotel Bookings",
    description:
      "From tea-country bungalows to Maldivian overwater villas matched to your budget and style.",
  },
  {
    icon: "route",
    title: "Tailor-Made Tours",
    description:
      "Itineraries built around your pace, interests and dates. Every day designed with you, not for you.",
  },
  {
    icon: "airport_shuttle",
    title: "Airport Transfers & Transport",
    description:
      "Meet-and-greet at Bandaranaike International, private chauffeured cars and comfortable coaches island-wide.",
  },
  {
    icon: "badge",
    title: "Visa Assistance",
    description:
      "Clear guidance and document support for Sri Lanka ETA and outbound visas for Sri Lankan travellers.",
  },
  {
    icon: "groups",
    title: "Corporate & Group Travel",
    description:
      "Incentives, conferences, pilgrimages and group tours planned, priced and managed end to end.",
  },
];

export const seedExperiences: Experience[] = [
  {
    name: "Safaris",
    where: "YALA · UDAWALAWE",
    image: img("experiences/safaris", "Leopard in Yala", "#C29B5E", "#3D5A3A"),
  },
  {
    name: "Train rides",
    where: "KANDY → ELLA",
    image: img(
      "experiences/train-rides",
      "Nine Arch Bridge, Ella",
      "#7FA08A",
      "#1F6F78",
    ),
  },
  {
    name: "Cultural villages",
    where: "HABARANA",
    image: img(
      "experiences/cultural-villages",
      "Village life",
      "#E2B67B",
      "#8A6A43",
    ),
  },
  {
    name: "Whale watching",
    where: "MIRISSA",
    image: img(
      "experiences/whale-watching",
      "Blue whale fluke",
      "#6FAEB3",
      "#17352D",
    ),
  },
  {
    name: "Tea country",
    where: "NUWARA ELIYA",
    image: img(
      "experiences/tea-country",
      "Tea estate in mist",
      "#B8D09A",
      "#4C7A55",
    ),
  },
  {
    name: "Temples",
    where: "KANDY · DAMBULLA",
    image: img(
      "experiences/temples",
      "Temple of the Tooth",
      "#F0C17A",
      "#9C5D33",
    ),
  },
];

export const seedTestimonials: Testimonial[] = [
  {
    name: "Sophie & Mark Ellison",
    country: "UNITED KINGDOM",
    countryCode: "GB",
    tour: "CLASSIC & CULTURAL",
    date: "03·2026",
    rating: 5,
    quote:
      "Every day felt like a new chapter. The Ella train at golden hour is something we will talk about forever.",
    image: img("stories/1", "Couple on the Ella train", "#E8C48C", "#7FA08A"),
    sample: true,
  },
  {
    name: "Aarav Mehta",
    country: "INDIA",
    countryCode: "IN",
    tour: "SRI RAMAYANA",
    date: "01·2026",
    rating: 5,
    quote:
      "Thoughtfully planned and deeply respectful of every sacred site. Our guide made the legends come alive.",
    image: img("stories/2", "Family at Seetha Amman", "#F0C17A", "#B8835A"),
    sample: true,
  },
  {
    name: "Lena Fischer",
    country: "GERMANY",
    countryCode: "DE",
    tour: "NATURE TOUR",
    date: "08·2025",
    rating: 5,
    quote:
      "Fourteen days, three safaris, one leopard and zero stress. Greenway handled absolutely everything.",
    image: img("stories/3", "Traveller at Sinharaja", "#A9C79A", "#3F7A6B"),
    sample: true,
  },
  {
    name: "Hiroshi & Mei Tanaka",
    country: "JAPAN",
    countryCode: "JP",
    tour: "SCENIC ESCAPES",
    date: "12·2025",
    rating: 5,
    quote:
      "Misty tea hills, then the sea. It was the honeymoon we did not know how to plan ourselves.",
    image: img("stories/4", "Couple at Galle Fort", "#C9D8B4", "#6E9A9A"),
    sample: true,
  },
];

export const seedGallery: GalleryItem[] = [
  {
    caption: "Sigiriya, Lion Rock",
    aspect: "4/5",
    image: img(
      "gallery/1",
      "Sigiriya Lion Rock from the air",
      "#E8C48C",
      "#93AE7E",
    ),
  },
  {
    caption: "Nine Arch Bridge",
    aspect: "1/1",
    image: img("gallery/2", "Nine Arch Bridge", "#7FA08A", "#1F6F78"),
  },
  {
    caption: "Stilt fishermen",
    aspect: "3/4",
    image: img("gallery/3", "Stilt fishermen", "#F0B86E", "#6E9A9A"),
  },
  {
    caption: "Yala, at last!",
    aspect: "5/4",
    image: img("gallery/4", "Leopard in Yala", "#C29B5E", "#3D5A3A"),
  },
  {
    caption: "Galle Fort walls",
    aspect: "1/1",
    image: img("gallery/5", "Galle Fort walls", "#D9A86A", "#1F6F78"),
  },
  {
    caption: "Tea country mist",
    aspect: "4/5",
    image: img("gallery/6", "Tea country in mist", "#B8D09A", "#4C7A55"),
  },
  {
    caption: "Ruwanweliseya",
    aspect: "5/4",
    image: img(
      "gallery/7",
      "Ruwanweliseya stupa, Anuradhapura",
      "#E0A15A",
      "#7A3B2A",
    ),
  },
  {
    caption: "South coast",
    aspect: "3/4",
    image: img(
      "gallery/8",
      "Palm-fringed beach on the south coast",
      "#6FAEB3",
      "#17352D",
    ),
  },
];

export const seedStats: Stat[] = [
  { flight: "GW 011", label: "Destinations", value: "11", status: "ON TIME" },
  {
    flight: "GW 005",
    label: "Signature tours",
    value: "05",
    status: "BOARDING",
  },
  {
    flight: "GW 240",
    label: "Happy travellers",
    value: "2400",
    status: "LANDED",
    sample: true,
  },
  {
    flight: "GW 012",
    label: "Years · Greenway name",
    value: "12",
    status: "ON TIME",
    sample: true,
  },
];

/** [Placeholder] Confirm the real opening hours (Sri Lanka time, UTC+5:30). */
export const seedHours: { days: string; hours: string }[] = [
  { days: "Mon – Fri", hours: "[09:00 – 18:00]" },
  { days: "Saturday", hours: "[09:00 – 14:00]" },
  { days: "Sun & public holidays", hours: "[WhatsApp only]" },
];

/** Questions on the contact page. */
export const seedContactFaqs: Faq[] = [
  {
    q: "How quickly will you reply?",
    a: "Within 24 hours, usually much sooner during office hours. For anything urgent — for example, if you're already travelling — WhatsApp or call us.",
  },
  {
    q: "Do I need to pay anything to get a quote?",
    a: "No. Quotes and itinerary suggestions are free and there's no obligation. We only ask for a deposit once you're happy with the plan and want to confirm.",
  },
  {
    q: "Can you change one of your tours to fit my dates?",
    a: "Yes — every tour is private and adjustable. Tell us your dates, group size and what you'd like more (or less) of, and we'll tailor the route.",
  },
  {
    q: "I live in Sri Lanka. Can you help with travel abroad?",
    a: "Yes. We arrange flights, hotels, transfers and visa guidance for Sri Lankan travellers heading to the Maldives, India, Dubai, Thailand, Singapore and beyond.",
  },
];
