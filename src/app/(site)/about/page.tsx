import type { Metadata } from "next";
import Link from "next/link";
import {
  getGroup,
  getOfficeHours,
  getSiteSettings,
  getTours,
} from "@/lib/content";
import { countWord, heritageYears } from "@/content/seed/group";
import { directionsHref } from "@/lib/office";
import { breadcrumbLd, organizationLd } from "@/lib/seo";
import { pad2, whatsappHref } from "@/lib/site";
import { MotionScope } from "@/components/motion/MotionScope";
import { Words } from "@/components/motion/Words";
import { SplitFlap } from "@/components/motion/SplitFlap";
import { CompactFooter } from "@/components/layout/SiteFooter";
import { WhatsAppFab } from "@/components/layout/Floating";
import { CompanyLogo } from "@/components/group/CompanyLogo";
import { Cta } from "@/components/ui/Cta";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Greenway World Tours is part of Greenway Group, trusted by families around Sri Lanka since 1986. Private journeys around Sri Lanka for visitors, and trips abroad for Sri Lankans.",
  alternates: { canonical: "/about" },
};

const mono = "font-mono text-[10px] font-medium leading-none tracking-[.2em]";

const VALUES = [
  {
    icon: "verified",
    title: "Honest advice",
    text: "We tell you what's realistic — the best season, real travel times and what's worth skipping — even when it isn't what you hoped to hear.",
    tag: "TAG 01 · CMB",
  },
  {
    icon: "check_circle",
    title: "Clear pricing",
    text: "Quotes that show what's included and what isn't. Quotes are free, and there's no payment until you're happy with the plan.",
    tag: "TAG 02 · KUR",
  },
  {
    icon: "groups",
    title: "One team, start to finish",
    text: "From your first message to the drive back to the airport, the same team looks after you — and we're on WhatsApp when you need us.",
    tag: "TAG 03 · ANY",
  },
  {
    icon: "favorite",
    title: "Local roots",
    text: "We're Sri Lankan, based in Kurunegala, and part of a group families here have trusted since 1986.",
    tag: "TAG 04 · LKA",
  },
];

const STEPS = [
  {
    title: "Tell us your idea",
    text: "Use the trip planner, call or WhatsApp. Dates, group size, interests — whatever you know so far.",
  },
  {
    title: "We design your route",
    text: "A travel designer replies within 24 hours with a tailored itinerary and a clear quote.",
  },
  {
    title: "Refine it together",
    text: "Change the pace, the hotels or the stops until it feels right. Quotes are always free.",
  },
  {
    title: "Confirm & book",
    text: "Only once you're happy do we take a deposit and lock in hotels, transport and tickets.",
  },
  {
    title: "Travel with us beside you",
    text: "A chauffeur-guide on the island, or our team a message away while you're abroad.",
  },
];

export default async function AboutPage() {
  const [site, tours, group, OFFICE_HOURS] = await Promise.all([
    getSiteSettings(),
    getTours(),
    getGroup(),
    getOfficeHours(),
  ]);
  const { founded: GROUP_FOUNDED, companies: groupCompanies } = group;
  const companyCountWord = countWord(groupCompanies.length);
  const years = heritageYears(GROUP_FOUNDED);
  const wa = whatsappHref(
    site.whatsappNumber,
    "Hi Greenway, I'd like to plan a trip",
  );

  const board: [string, string, string][] = [
    ["GW 1986", "Greenway Group founded", String(GROUP_FOUNDED)],
    ["GW 040", "Years of Greenway heritage", `${years}+`],
    ["GW 009", "Companies in the group", pad2(groupCompanies.length)],
    ["GW 005", "Signature island tours", pad2(tours.length)],
  ];

  return (
    <MotionScope className="relative min-h-screen overflow-x-clip bg-ivory">
      <JsonLd data={organizationLd(site)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <main id="main">
        {/* ------------------------------------------------------------ Hero */}
        <section className="relative overflow-hidden bg-[radial-gradient(80%_90%_at_80%_20%,#1F4537_0%,#10281F_50%,#0B1A15_100%)] px-[clamp(20px,4vw,56px)] pb-[clamp(72px,9vw,130px)] pt-[clamp(140px,18vh,190px)] text-ivory">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            className="absolute right-0 top-[60px] h-[70%] w-[70%] opacity-50"
          >
            <path
              d="M0 280 C 300 270, 520 120, 1000 30"
              fill="none"
              stroke="#B7DF62"
              strokeWidth="1.4"
              strokeDasharray="4 8"
            />
            <path
              d="M120 300 C 420 260, 640 200, 1000 160"
              fill="none"
              stroke="#F7F7F2"
              strokeOpacity=".3"
              strokeWidth="1"
              strokeDasharray="2 8"
            />
          </svg>
          <div className="site-container relative grid grid-cols-[minmax(0,1fr)] items-center gap-[clamp(40px,6vw,88px)] min-[1024px]:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
            <div className="flex flex-col gap-6">
              <nav
                aria-label="Breadcrumb"
                className="font-mono text-[11px] font-medium leading-none tracking-[.16em] text-ivory/80"
              >
                <ol className="flex list-none gap-2.5 p-0">
                  <li>
                    <Link
                      href="/"
                      className="-my-2 inline-block py-2 hover:text-lime"
                    >
                      HOME
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-lime">
                    ABOUT
                  </li>
                </ol>
              </nav>
              <h1
                data-wordin
                className="m-0 max-w-[13ch] font-serif text-[clamp(52px,7.4vw,120px)] font-normal leading-[.92] tracking-[-.025em]"
              >
                <Words
                  mode="in"
                  parts={[
                    { text: "A Greenway name, " },
                    { text: "built for travel.", em: true },
                  ]}
                />
              </h1>
              <p
                data-reveal="200"
                className="m-0 max-w-[540px] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-ivory/80"
              >
                Greenway World Tours is part of Greenway Group — trusted by
                families around Sri Lanka since {GROUP_FOUNDED}. We bring that
                same honesty and care to travel: journeys around Sri Lanka for
                visitors, and trips abroad for Sri Lankans.
              </p>
              <div data-reveal="320" className="flex flex-wrap gap-3">
                <Cta href="/tours" route="KUR → ALL TOURS" size="md">
                  Explore our tours
                </Cta>
                <Link
                  href="/group"
                  data-route="KUR → GREENWAY GROUP"
                  className="inline-flex h-[52px] items-center gap-2 rounded-full border border-ivory/30 px-6 text-[15px] font-semibold hover:border-lime hover:text-lime"
                >
                  Meet Greenway Group
                </Link>
              </div>
            </div>
            <PassportCard years={years} founded={GROUP_FOUNDED} />
          </div>
        </section>

        {/* ------------------------------------------------------------ Story */}
        <section
          aria-labelledby="story-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-col gap-[clamp(40px,5vw,64px)]">
            <Eyebrow no="01">Our story</Eyebrow>
            <h2
              id="story-title"
              data-words
              className="m-0 max-w-[18ch] font-serif text-[clamp(40px,5.6vw,92px)] font-normal leading-[.98] tracking-[-.025em] text-balance"
            >
              <Words
                mode="scroll"
                emClassName="italic text-teal"
                parts={[
                  { text: `${years} years of trust, now ` },
                  { text: "taking you further.", em: true },
                ]}
              />
            </h2>
            <div className="grid items-start gap-[clamp(32px,5vw,72px)] min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex flex-col gap-5 text-[clamp(16px,1.25vw,18px)] leading-[1.7] text-pretty">
                <p data-reveal className="m-0">
                  Greenway began in {GROUP_FOUNDED} in Kurunegala, helping Sri
                  Lankan workers find safe, well-paid jobs abroad. Over the
                  years the same people built new companies around what local
                  families kept asking for — land to build a home, good schools,
                  practical training and honest help with visas.
                </p>
                <p data-reveal="100" className="m-0">
                  Greenway World Tours is the group&apos;s travel company. It
                  runs on its own, with its own team — but it shares the
                  Greenway name and the way of working behind it: tell people
                  the truth, keep things clear, and stay with them until the job
                  is done.
                </p>
                <p data-reveal="200" className="m-0 text-muted">
                  For visitors, that means private, chauffeur-guided journeys
                  across the island, starting where you land at Colombo airport.
                  For Sri Lankans, it means flights, hotels, transfers and visa
                  support for trips abroad — one team, one booking.
                </p>
                <Link
                  data-reveal="300"
                  href="/group"
                  className="inline-flex items-center gap-2.5 self-start border-b-[1.5px] border-forest py-2.5 font-bold"
                >
                  Meet the companies of Greenway Group{" "}
                  <Icon name="arrow_forward" className="text-xl" />
                </Link>
              </div>
              <div className="flex flex-col gap-4">
                <div
                  data-reveal
                  className="relative aspect-[4/3] overflow-hidden rounded-[26px]"
                >
                  <Photo
                    image={{
                      slot: "about/story",
                      label: "Our team at the Kurunegala office",
                      alt: "The Greenway World Tours team at the office in Kurunegala",
                      c1: "#8DB39A",
                      c2: "#1F4537",
                    }}
                    sizes="(max-width: 1024px) 100vw, 640px"
                  />
                </div>
                <div
                  data-reveal="120"
                  className="rounded-[24px] border border-ivory/8 bg-board p-[clamp(14px,2vw,24px)] text-ivory"
                >
                  <div
                    aria-hidden="true"
                    className={`${mono} grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-ivory/10 px-1 pb-3 text-ivory/60 min-[640px]:grid-cols-[84px_minmax(0,1fr)_auto]`}
                  >
                    <span className="max-[639px]:hidden">FLIGHT</span>
                    <span>HERITAGE</span>
                    <span className="text-right">COUNT</span>
                  </div>
                  <dl className="m-0">
                    {board.map(([code, label, value]) => (
                      <div
                        key={code}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-ivory/7 px-1 py-3.5 last:border-b-0 min-[640px]:grid-cols-[84px_minmax(0,1fr)_auto]"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs tracking-[.06em] text-lime max-[639px]:hidden"
                        >
                          {code}
                        </span>
                        <dt className="font-mono text-[13px] font-semibold uppercase leading-tight tracking-[.06em]">
                          {label}
                        </dt>
                        <dd className="m-0">
                          <SplitFlap
                            value={value}
                            className="font-mono text-[clamp(20px,2.4vw,30px)] font-semibold leading-none"
                          />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- What we do */}
        <section
          aria-labelledby="what-title"
          className="bg-sage px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-col gap-[clamp(36px,5vw,56px)]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-[22px]">
                <Eyebrow no="02">What we do</Eyebrow>
                <h2
                  id="what-title"
                  data-reveal
                  className="m-0 font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
                >
                  Two directions,{" "}
                  <em className="italic text-teal">one team.</em>
                </h2>
              </div>
              <p
                data-reveal
                className="m-0 max-w-[400px] text-base leading-[1.6] text-muted"
              >
                Whether you&apos;re landing in Sri Lanka or leaving from it, the
                same people plan, book and look after your trip.
              </p>
            </div>
            <div
              data-stagger="120"
              className="grid gap-5 min-[900px]:grid-cols-2"
            >
              <DirectionCard
                sign="ARRIVALS"
                icon="flight"
                iconClass="rotate-[135deg]"
                accent="text-lime"
                title="Visiting Sri Lanka"
                text="Private journeys around the island, built around your pace and interests."
                items={[
                  "Private, chauffeur-guided tours",
                  "Tailor-made itineraries",
                  "Hand-picked hotels for every budget",
                  "Airport meet & greet and transfers",
                ]}
                href="/tours"
                cta="Explore island tours"
                route="CMB → ALL TOURS"
              />
              <DirectionCard
                sign="DEPARTURES"
                icon="flight_takeoff"
                accent="text-amber"
                title="Travelling from Sri Lanka"
                text="Holidays and trips abroad for Sri Lankans — from a Maldives weekend to a family tour of Thailand."
                items={[
                  "Flight tickets at the best fares",
                  "Hotels and resorts abroad",
                  "Visa guidance and documents",
                  "Group, corporate and pilgrimage travel",
                ]}
                href="/plan-your-trip?dest=Other"
                cta="Plan a trip abroad"
                route="CMB → ANYWHERE"
              />
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- Values */}
        <section
          aria-labelledby="values-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-col gap-[clamp(40px,5vw,64px)]">
            <div className="flex flex-col gap-[22px]">
              <Eyebrow no="03">What we stand for</Eyebrow>
              <h2
                id="values-title"
                data-reveal
                className="m-0 max-w-[16ch] font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
              >
                The way we travel{" "}
                <em className="italic text-teal">with you.</em>
              </h2>
            </div>
            <ul
              data-stagger="110"
              className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-x-6 gap-y-10 p-0 pt-6"
            >
              {VALUES.map((v, i) => (
                <li key={v.title} className="relative">
                  {/* Luggage tag: string, eyelet, tag body. */}
                  <div
                    className="relative flex h-full flex-col gap-4 rounded-[22px] rounded-t-[60px] border border-forest/12 bg-paper px-6 pb-7 pt-12 shadow-[0_18px_36px_rgba(23,53,45,.1)] transition-transform duration-500 ease-out-expo hover:rotate-0"
                    style={{ rotate: `${i % 2 ? 1.4 : -1.4}deg` }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-4 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-forest/25 bg-ivory"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-7 left-1/2 h-10 w-px -translate-x-1/2 bg-forest/30"
                    />
                    <span className={`${mono} text-muted`}>{v.tag}</span>
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-lime text-forest">
                      <Icon name={v.icon} className="text-[22px]" />
                    </span>
                    <h3 className="m-0 font-serif text-[28px] font-normal leading-[1.1]">
                      {v.title}
                    </h3>
                    <p className="m-0 text-[15px] leading-[1.6] text-muted">
                      {v.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------ How we work */}
        <section
          aria-labelledby="how-title"
          className="bg-night px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-ivory"
        >
          <div className="site-container flex flex-col gap-[clamp(40px,5vw,64px)]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-[22px]">
                <Eyebrow no="04" tone="light">
                  How we work
                </Eyebrow>
                <h2
                  id="how-title"
                  data-reveal
                  className="m-0 max-w-[16ch] font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
                >
                  Five steps from idea{" "}
                  <em className="italic text-lime">to arrival.</em>
                </h2>
              </div>
              <span className="font-mono text-xs font-medium leading-[1.6] tracking-[.18em] text-ivory/70">
                ROUTE · YOUR IDEA → YOUR TRIP
                <br />
                <span className="text-amber">
                  ● NO PAYMENT UNTIL YOU&apos;RE HAPPY
                </span>
              </span>
            </div>
            <ol
              data-stagger="120"
              className="relative m-0 grid list-none gap-8 p-0 min-[1024px]:grid-cols-5 min-[1024px]:gap-6"
            >
              <span
                aria-hidden="true"
                className="absolute left-[21px] top-2 bottom-2 border-l-2 border-dashed border-ivory/20 min-[1024px]:bottom-auto min-[1024px]:left-2 min-[1024px]:right-2 min-[1024px]:top-[21px] min-[1024px]:border-l-0 min-[1024px]:border-t-2"
              />
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className="relative flex gap-5 min-[1024px]:flex-col min-[1024px]:gap-5"
                >
                  <span
                    className={`relative z-[1] grid h-11 w-11 shrink-0 place-items-center rounded-full font-mono text-sm font-semibold ${i === STEPS.length - 1 ? "bg-lime text-forest" : "border border-ivory/25 bg-night text-lime"}`}
                  >
                    {i === STEPS.length - 1 ? (
                      <Icon name="flight" className="rotate-45 text-xl" />
                    ) : (
                      pad2(i + 1)
                    )}
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className={`${mono} text-ivory/55`}>
                      STOP {pad2(i + 1)}
                    </span>
                    <strong className="font-serif text-[26px] font-normal leading-[1.1]">
                      {s.title}
                    </strong>
                    <span className="text-[15px] leading-[1.6] text-ivory/75">
                      {s.text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------------------ Visit */}
        <section
          aria-labelledby="visit-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div
            data-reveal
            className="site-container grid overflow-hidden rounded-[30px] bg-paper shadow-[0_24px_60px_rgba(23,53,45,.1)] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
          >
            <div className="flex flex-col gap-6 p-[clamp(26px,4vw,56px)]">
              <Eyebrow no="05">Visit us</Eyebrow>
              <h2
                id="visit-title"
                className="m-0 font-serif text-[clamp(36px,4vw,60px)] font-normal leading-[1.02] tracking-[-.02em]"
              >
                Come and meet us{" "}
                <em className="italic text-teal">in Kurunegala.</em>
              </h2>
              <ul className="m-0 flex list-none flex-col gap-4 p-0 text-[15px]">
                <li className="flex items-start gap-3">
                  <Icon name="public" className="mt-0.5 text-xl text-teal" />
                  <address className="not-italic leading-normal">
                    {site.address.join(", ")}
                  </address>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="schedule" className="mt-0.5 text-xl text-teal" />
                  <span className="leading-normal">
                    {OFFICE_HOURS.map(([d, h]) => (
                      <span key={d} className="block">
                        {d} ·{" "}
                        <span className="font-mono text-[13px] font-semibold">
                          {h}
                        </span>
                      </span>
                    ))}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="call" className="mt-0.5 text-xl text-teal" />
                  <a
                    href={`tel:${site.phoneE164}`}
                    className="font-bold hover:text-teal"
                  >
                    {site.phoneDisplay}
                  </a>
                </li>
              </ul>
              <div className="flex flex-wrap gap-3">
                <a
                  href={directionsHref(site)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[52px] items-center gap-2 rounded-full bg-forest px-6 text-[15px] font-bold text-ivory hover:bg-teal"
                >
                  <Icon name="route" className="text-lg" />
                  Get directions
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[52px] items-center gap-2 rounded-full border border-forest/25 px-6 text-[15px] font-bold hover:border-forest"
                >
                  <Icon name="chat" className="text-lg" />
                  WhatsApp us
                </a>
              </div>
            </div>
            <div className="relative min-h-[280px]">
              <Photo
                image={{
                  slot: "about/office",
                  label: "Our Kurunegala office",
                  alt: "The Greenway World Tours office on Colombo Road, Kurunegala",
                  c1: "#C9D8B4",
                  c2: "#4C7A55",
                }}
                sizes="(max-width: 900px) 100vw, 640px"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ Group */}
        <section
          aria-labelledby="group-title"
          className="bg-night px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,130px)] text-ivory"
        >
          <div className="site-container flex flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-[22px]">
                <Eyebrow no="06" tone="light">
                  Greenway Group
                </Eyebrow>
                <h2
                  id="group-title"
                  data-reveal
                  className="m-0 max-w-[18ch] font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
                >
                  One of {companyCountWord}{" "}
                  <em className="italic text-lime">Greenway companies.</em>
                </h2>
              </div>
              <Cta href="/group" route="KUR → GREENWAY GROUP" size="md">
                Meet Greenway Group
              </Cta>
            </div>
            <ul
              data-stagger="60"
              className="m-0 grid list-none grid-cols-3 gap-3 p-0 min-[640px]:grid-cols-5 min-[1024px]:grid-cols-9"
            >
              {groupCompanies.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/group#${c.slug}`}
                    className={`group flex h-full flex-col items-center gap-2.5 rounded-[20px] border p-3 text-center transition-colors ${c.current ? "border-lime bg-lime/10" : "border-ivory/12 bg-ivory/[.04] hover:bg-ivory/10"}`}
                  >
                    <CompanyLogo
                      company={c}
                      sizes="120px"
                      className="aspect-square w-full"
                      textClassName="text-[clamp(16px,2vw,22px)]"
                    />
                    <span className="text-[12px] font-semibold leading-tight text-ivory/85">
                      {c.name.replace("Greenway ", "")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <CompactFooter
        site={site}
        heading="Ready when you are."
        emphasis="Let's plan your trip."
      />
      <WhatsAppFab number={site.whatsappNumber} />
    </MotionScope>
  );
}

/** Hero visual: the company's "passport" data page, with an ink stamp. */
function PassportCard({
  years,
  founded: GROUP_FOUNDED,
}: {
  years: number;
  founded: number;
}) {
  const fields: [string, string][] = [
    ["NAME", "Greenway World Tours"],
    ["MEMBER OF", "Greenway Group"],
    ["HOME BASE", "Kurunegala, Sri Lanka"],
    ["GROUP SINCE", `${GROUP_FOUNDED} · ${years} years`],
    ["ROUTES", "Island tours · Trips abroad"],
  ];
  return (
    <div
      data-reveal="250"
      className="relative mx-auto w-full max-w-[520px] min-[1024px]:rotate-[2.5deg]"
    >
      <div className="overflow-hidden rounded-[26px] bg-paper text-forest shadow-[0_40px_80px_rgba(0,0,0,.4)]">
        <div
          className={`${mono} flex items-center justify-between gap-3 bg-forest px-5 py-3.5 text-ivory`}
        >
          <span className="whitespace-nowrap">
            TRAVEL DOCUMENT
            <span className="max-[479px]:hidden"> · SRI LANKA</span>
          </span>
          <span className="whitespace-nowrap text-lime">TYPE P · LKA</span>
        </div>
        <div className="grid grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] gap-5 p-5 min-[480px]:p-6">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
            <Photo
              image={{
                slot: "about/passport",
                label: "Team photo",
                alt: "The Greenway World Tours team",
                c1: "#E2B67B",
                c2: "#5E7A55",
              }}
              sizes="220px"
              tagClassName="left-2 bottom-2 max-[479px]:hidden"
            />
          </div>
          <dl className="m-0 flex min-w-0 flex-col gap-3">
            {fields.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1">
                <dt className={`${mono} text-[9px] text-muted`}>{k}</dt>
                <dd className="m-0 font-mono text-[12.5px] font-semibold uppercase leading-tight [overflow-wrap:anywhere] min-[480px]:text-[13.5px]">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div
          aria-hidden="true"
          className="border-t border-forest/12 bg-mist/60 px-5 py-3 font-mono text-[clamp(9px,2.3vw,12px)] leading-[1.6] tracking-[.12em] text-forest/70"
        >
          <span className="block truncate">
            P&lt;LKAGREENWAY&lt;&lt;WORLD&lt;TOURS&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
          </span>
          <span className="block truncate">
            GWT{GROUP_FOUNDED}
            &lt;&lt;KURUNEGALA&lt;&lt;CMB&lt;&lt;ISLAND&lt;&lt;WORLD&lt;&lt;&lt;
          </span>
        </div>
      </div>
      {/* Ink stamp pressed onto the page. */}
      <div
        aria-hidden="true"
        data-stamp="900"
        className="stamp-ink absolute -right-2 -top-14 grid h-[110px] w-[110px] -rotate-12 place-items-center rounded-full border-[3px] border-amber bg-night/30 text-amber backdrop-blur-[1px] min-[480px]:-bottom-8 min-[480px]:-left-8 min-[480px]:right-auto min-[480px]:top-auto min-[480px]:h-[132px] min-[480px]:w-[132px] min-[480px]:bg-transparent min-[480px]:backdrop-blur-none"
      >
        <div className="absolute inset-[7px] rounded-full border-[1.5px] border-dashed border-current" />
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="font-mono text-[8.5px] font-semibold tracking-[.22em]">
            GREENWAY GROUP
          </span>
          <span className="whitespace-nowrap font-sans text-[18px] font-extrabold leading-none tracking-[.04em] min-[480px]:text-[22px]">
            EST. {GROUP_FOUNDED}
          </span>
          <span className="font-mono text-[8.5px] font-semibold tracking-[.2em]">
            ★ KURUNEGALA ★
          </span>
        </div>
      </div>
    </div>
  );
}

function DirectionCard({
  sign,
  icon,
  iconClass = "",
  accent,
  title,
  text,
  items,
  href,
  cta,
  route,
}: {
  sign: string;
  icon: string;
  iconClass?: string;
  accent: string;
  title: string;
  text: string;
  items: string[];
  href: string;
  cta: string;
  route: string;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[26px] bg-paper shadow-[0_18px_40px_rgba(23,53,45,.08)]">
      {/* Airport wayfinding sign */}
      <div className="flex items-center justify-between gap-4 bg-night px-6 py-5 text-ivory">
        <span
          className={`font-mono text-[clamp(22px,2.6vw,32px)] font-semibold leading-none tracking-[.14em] ${accent}`}
        >
          {sign}
        </span>
        <span
          className={`grid h-12 w-12 place-items-center rounded-xl bg-ivory/10 ${accent}`}
        >
          <Icon name={icon} className={`text-[26px] ${iconClass}`} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-5 p-[clamp(22px,3vw,34px)]">
        <h3 className="m-0 font-serif text-[clamp(30px,2.8vw,40px)] font-normal leading-[1.05]">
          {title}
        </h3>
        <p className="m-0 leading-[1.6] text-muted">{text}</p>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {items.map((x) => (
            <li
              key={x}
              className="flex items-start gap-2.5 text-[15px] font-semibold"
            >
              <Icon name="check" className="mt-0.5 text-lg text-teal" />
              {x}
            </li>
          ))}
        </ul>
        <Link
          href={href}
          data-route={route}
          className="mt-auto inline-flex items-center gap-2.5 self-start border-b-[1.5px] border-forest py-2.5 font-bold"
        >
          {cta} <Icon name="arrow_forward" className="text-xl" />
        </Link>
      </div>
    </div>
  );
}
