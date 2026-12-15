import type { Metadata } from "next";
import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import {
  getSiteSettings,
  getTour,
  getTourForPreview,
  getTours,
} from "@/lib/content";
import { getStaff } from "@/lib/auth/guard";
import { can } from "@/lib/auth/roles";
import { buildRouteMap } from "@/lib/geo/route-map";
import {
  absolute,
  breadcrumbLd,
  defaultOgImage,
  faqLd,
  tourLd,
} from "@/lib/seo";
import { whatsappHref } from "@/lib/site";
import { MotionScope } from "@/components/motion/MotionScope";
import { Words, type WordPart } from "@/components/motion/Words";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo, resolveImage } from "@/components/ui/Photo";
import { formatFare } from "@/components/tours/JourneyPassCard";
import { CompactFooter } from "@/components/layout/SiteFooter";
import { WhatsAppFab } from "@/components/layout/Floating";
import { Itinerary } from "@/components/tour/Itinerary";
import {
  Accommodation,
  BookingPanel,
  FaqList,
  HeroGallery,
} from "@/components/tour/TourInteractive";

export async function generateStaticParams() {
  return (await getTours()).map((t) => ({ slug: t.slug }));
}

/**
 * Staff previewing from the console (draft mode + tours permission) see the saved version, drafts
 * included. Everyone else sees published tours only.
 */
async function loadTour(slug: string) {
  if ((await draftMode()).isEnabled) {
    const staff = await getStaff();
    if (staff && can(staff.role, "tours.manage"))
      return { tour: await getTourForPreview(slug), preview: true };
  }
  return { tour: await getTour(slug), preview: false };
}

export async function generateMetadata({
  params,
}: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { tour, preview } = await loadTour(slug);
  if (!tour) return {};
  if (preview)
    return {
      title: `Preview: ${tour.title}`,
      robots: { index: false, follow: false },
    };
  const img = resolveImage(tour.gallery[0]);
  const title =
    tour.seo?.title ?? `${tour.title} — ${tour.days} days in Sri Lanka`;
  const description = tour.seo?.description ?? tour.description;
  return {
    title,
    description,
    alternates: { canonical: `/tours/${tour.slug}` },
    openGraph: {
      title,
      description,
      url: `/tours/${tour.slug}`,
      images: img ? [{ url: img }] : [{ url: defaultOgImage() }],
    },
  };
}

const STAMP_COLORS = ["#1F6F78", "#5E7A2E", "#B8690F", "#17352D"];
const STAMP_ROT = [-8, 5, -3, 9, -6, 4, -10, 7, -2, 6, -5, 3];

/** Split the title so `titleEmphasis` renders italic lime. */
function titleParts(title: string, em?: string): WordPart[] {
  if (!em || !title.includes(em)) return [{ text: title }];
  const [before, after] = title.split(em);
  return [{ text: before }, { text: em, em: true }, { text: after }].filter(
    (p) => p.text,
  );
}

const sectionCls = "flex flex-col border-b border-forest/12 py-14";

export default async function TourPage({ params }: PageProps<"/tours/[slug]">) {
  const { slug } = await params;
  const [{ tour, preview }, tours, site] = await Promise.all([
    loadTour(slug),
    getTours(),
    getSiteSettings(),
  ]);
  if (!tour) notFound();

  const geo = buildRouteMap(tour.stops);
  const fare = formatFare(tour);
  const related = tours.filter((t) => t.slug !== tour.slug).slice(0, 3);
  const enquireHref = `/plan-your-trip?tour=${tour.slug}`;
  const stopNames = tour.stops.filter((s) => !s.hideLabel).map((s) => s.name);
  const imageUrls = tour.gallery
    .map((g) => resolveImage(g))
    .filter((u): u is string => Boolean(u))
    .map((u) => (u.startsWith("http") ? u : absolute(u)));

  return (
    <MotionScope className="relative overflow-x-clip bg-ivory">
      <JsonLd data={tourLd(tour, imageUrls)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Tours", path: "/tours" },
          { name: tour.title, path: `/tours/${tour.slug}` },
        ])}
      />
      <JsonLd data={faqLd(tour.faqs)} />
      {preview && (
        <form
          method="post"
          action={`/admin/tours/preview?back=/tours/${tour.slug}`}
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-[560px] items-center justify-between gap-3 rounded-full bg-amber px-5 py-2.5 text-forest shadow-xl"
        >
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[.16em]">
            Staff preview · saved version
          </span>
          <button
            type="submit"
            className="rounded-full bg-forest px-4 py-1.5 text-[13px] font-bold text-ivory"
          >
            Exit preview
          </button>
        </form>
      )}
      <main id="main">
        {/* ------------------------------------------------------------- Hero */}
        <section className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden bg-night text-ivory">
          <HeroGallery shots={tour.gallery} />
          <div className="relative mx-auto box-border flex w-full max-w-[1360px] flex-wrap items-end justify-between gap-8 px-[clamp(20px,4vw,56px)] pb-[clamp(32px,5vw,56px)] pt-[140px] min-[861px]:pr-[clamp(380px,32vw,460px)]">
            <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-[22px]">
              <nav
                aria-label="Breadcrumb"
                className="font-mono text-[11px] font-medium leading-none tracking-[.16em] text-ivory/80"
              >
                <ol className="flex list-none flex-wrap gap-2.5 p-0">
                  <li>
                    <Link
                      href="/"
                      className="-my-2 inline-block py-2 hover:text-lime"
                    >
                      HOME
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href="/tours"
                      className="-my-2 inline-block py-2 hover:text-lime"
                    >
                      TOURS
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-lime">
                    {tour.title.toUpperCase()}
                  </li>
                </ol>
              </nav>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] font-semibold uppercase leading-none tracking-[.1em] min-[640px]:gap-x-3.5 min-[640px]:text-[13px] min-[640px]:tracking-[.14em]">
                <span className="whitespace-nowrap text-lime">{tour.code}</span>
                <span>{tour.from.name}</span>
                <span
                  aria-hidden="true"
                  className="min-w-3 max-w-[60px] flex-[1_1_12px] border-t-[1.5px] border-dashed border-ivory/60"
                />
                <Icon name="airport_shuttle" className="text-lg" />
                <span
                  aria-hidden="true"
                  className="min-w-3 max-w-[60px] flex-[1_1_12px] border-t-[1.5px] border-dashed border-ivory/60"
                />
                <span>{tour.to.name}</span>
              </div>
              <h1
                data-wordin
                className="m-0 font-serif text-[clamp(56px,8vw,128px)] font-normal leading-[.92] tracking-[-.025em]"
              >
                <Words
                  mode="in"
                  parts={titleParts(tour.title, tour.titleEmphasis)}
                />
              </h1>
              <div className="flex flex-wrap gap-2.5">
                <span className="inline-flex h-10 items-center gap-2 rounded-full border border-ivory/25 bg-ivory/12 px-4 font-mono text-xs font-medium leading-none tracking-[.12em] backdrop-blur-[10px]">
                  <Icon name="schedule" className="text-base" />
                  {tour.days} DAYS · {tour.nights} NIGHTS
                </span>
                <span className="inline-flex h-10 items-center gap-2 rounded-full border border-ivory/25 bg-ivory/12 px-4 font-mono text-xs font-medium uppercase leading-none tracking-[.12em] backdrop-blur-[10px]">
                  <Icon
                    name="airline_seat_recline_extra"
                    className="text-base"
                  />
                  CLASS · {tour.className}
                </span>
                <span className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-4 font-mono text-xs font-semibold uppercase leading-none tracking-[.12em] text-forest">
                  STARTING {fare.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-[clamp(32px,5vw,72px)] px-[clamp(20px,4vw,56px)]">
          <div className="flex min-w-0 flex-[1_1_620px] flex-col">
            {/* Overview */}
            <section
              aria-labelledby="ov-title"
              className={`${sectionCls} gap-7 pt-[clamp(64px,7vw,100px)]`}
            >
              <Eyebrow no="01">Overview</Eyebrow>
              <h2
                id="ov-title"
                data-reveal
                className="m-0 font-serif text-[clamp(36px,4vw,60px)] font-normal leading-[1.02] tracking-[-.02em] text-balance"
              >
                {tour.overviewHeading.text}{" "}
                <em className="italic text-teal">
                  {tour.overviewHeading.emphasis}
                </em>
              </h2>
              <p
                data-reveal
                className="m-0 max-w-[62ch] text-[clamp(17px,1.35vw,20px)] leading-[1.65] text-pretty"
              >
                {tour.description}
              </p>
              <dl
                data-stagger="70"
                className="m-0 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3"
              >
                {[
                  ["DURATION", `${tour.days} days / ${tour.nights} nights`],
                  ["STARTS AT", tour.facts.boardsAt],
                  ["ENDS AT", tour.facts.landsAt],
                  ["TRAVEL STYLE", tour.facts.style],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-col gap-2 rounded-[18px] bg-sage p-[18px]"
                  >
                    <dt className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">
                      {k}
                    </dt>
                    <dd className="m-0 font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Highlights as passport stamps */}
            <section
              aria-labelledby="hl-title"
              className={`${sectionCls} gap-9`}
            >
              <Eyebrow no="02">
                <span id="hl-title">
                  Highlights · {tour.highlights.length} stamps
                </span>
              </Eyebrow>
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(132px,1fr))] justify-items-center gap-x-4 gap-y-7 p-0">
                {tour.highlights.map((h, i) => {
                  const rect = i % 3 === 1;
                  const c = STAMP_COLORS[i % 4];
                  return (
                    <li
                      key={h}
                      data-stamp={(i % 5) * 90}
                      className="stamp-ink relative box-border grid w-32 place-items-center p-3 text-center"
                      style={{
                        height: rect ? 104 : 128,
                        borderRadius: rect ? 16 : "50%",
                        border: `2.5px solid ${c}`,
                        color: c,
                        rotate: `${STAMP_ROT[i % STAMP_ROT.length]}deg`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-1.5 border-[1.2px] border-dashed border-current opacity-80"
                        style={{ borderRadius: rect ? 16 : "50%" }}
                      />
                      <span className="flex flex-col items-center gap-[5px]">
                        <span
                          aria-hidden="true"
                          className="font-mono text-[8.5px] font-semibold leading-none tracking-[.2em]"
                        >
                          ★ {String(i + 1).padStart(2, "0")} ★
                        </span>
                        <span className="font-sans text-[11.5px] font-extrabold uppercase leading-[1.1] tracking-[.05em]">
                          {h}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Itinerary + route map */}
            <section
              aria-labelledby="it-title"
              className={`${sectionCls} gap-9`}
            >
              <div className="flex flex-col gap-5">
                <Eyebrow no="03">Journey plan · Day by day</Eyebrow>
                <h2
                  id="it-title"
                  data-reveal
                  className="m-0 font-serif text-[clamp(36px,4vw,60px)] font-normal leading-[1.02] tracking-[-.02em]"
                >
                  Your route,{" "}
                  <em className="italic text-teal">stop by stop.</em>
                </h2>
              </div>
              <Itinerary
                steps={tour.itinerary}
                geo={geo}
                code={tour.code}
                totalDays={tour.days}
                mapLabel={`Map of Sri Lanka showing the tour route through ${stopNames.join(", ")}`}
              />
            </section>

            {/* Inclusions */}
            <section
              aria-labelledby="inc-title"
              className={`${sectionCls} gap-7`}
            >
              <Eyebrow no="04">
                <span id="inc-title">Baggage allowance</span>
              </Eyebrow>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
                {(
                  [
                    ["Included", tour.inclusions, "check_circle", "text-moss"],
                    ["Not included", tour.exclusions, "cancel", "text-rust"],
                  ] as const
                ).map(([h, items, icon, color]) => (
                  <div
                    key={h}
                    className="flex flex-col gap-4 rounded-[22px] border border-forest/10 bg-paper p-[26px]"
                  >
                    <h3 className="m-0 font-serif text-[28px] font-normal leading-none">
                      {h}
                    </h3>
                    <ul className="m-0 flex list-none flex-col gap-3 p-0">
                      {items.map((x) => (
                        <li
                          key={x}
                          className="flex gap-3 text-[15px] leading-normal"
                        >
                          <Icon name={icon} className={`text-xl ${color}`} />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <span className="font-mono text-[11px] font-medium leading-normal tracking-[.1em] text-muted">
                [Placeholder] Confirm inclusions &amp; exclusions with
                operations before publishing.
              </span>
            </section>

            {/* Accommodation */}
            <section
              aria-labelledby="stay-title"
              className={`${sectionCls} gap-7`}
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <Eyebrow no="05">
                  <span id="stay-title">Where you&apos;ll stay</span>
                </Eyebrow>
              </div>
              <div className="flex flex-col gap-7 [&>[role=tablist]]:self-start">
                <Accommodation stays={tour.stays} />
              </div>
              <span className="font-mono text-[11px] font-medium leading-normal tracking-[.1em] text-muted">
                [Placeholder] Hotels are confirmed in your tailored quote.
              </span>
            </section>

            {/* FAQ */}
            <section
              id="faq"
              aria-labelledby="faq-title"
              className={`${sectionCls} gap-6`}
            >
              <Eyebrow no="06">
                <span id="faq-title">Before you fly · FAQ</span>
              </Eyebrow>
              <FaqList faqs={tour.faqs} />
            </section>
          </div>

          {/* Desktop booking panel */}
          <aside
            aria-label="Book this tour"
            className="sticky top-[100px] z-[4] -mt-20 hidden flex-[0_0_360px] pb-10 min-[1100px]:block"
          >
            <BookingPanel
              slug={tour.slug}
              code={tour.code}
              title={tour.title}
              fare={fare}
              whatsapp={site.whatsappNumber}
            />
          </aside>
        </div>

        {/* Related tours */}
        <section
          aria-labelledby="rel-title"
          className="bg-sage px-[clamp(20px,4vw,56px)] py-[clamp(64px,8vw,120px)]"
        >
          <div className="site-container flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <h2
                id="rel-title"
                data-reveal
                className="m-0 font-serif text-[clamp(36px,4vw,60px)] font-normal leading-none tracking-[-.02em]"
              >
                More <em className="italic text-teal">journeys.</em>
              </h2>
              <Link
                href="/tours"
                className="inline-flex items-center gap-2.5 border-b-[1.5px] border-forest py-2.5 font-bold"
              >
                All tours <Icon name="arrow_forward" className="text-xl" />
              </Link>
            </div>
            <div
              data-stagger="100"
              className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5"
            >
              {related.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tours/${t.slug}`}
                  data-cursor="View"
                  data-route={`${t.from.name} → ${t.to.name}`}
                  className="flex flex-col overflow-hidden rounded-[22px] bg-paper text-forest shadow-[0_10px_24px_rgba(23,53,45,.07)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_26px_40px_rgba(23,53,45,.16)]"
                >
                  <div className="flex justify-between bg-forest px-[18px] py-[11px] font-mono text-[10px] font-medium leading-none tracking-[.2em] text-ivory">
                    <span>JOURNEY PASS</span>
                    <span className="text-lime">{t.code}</span>
                  </div>
                  <div className="relative h-[150px]">
                    <Photo
                      image={t.gallery[0]}
                      sizes="400px"
                      tagClassName="left-3 bottom-3"
                    />
                  </div>
                  <div className="flex flex-col gap-2.5 px-5 py-[18px]">
                    <span className="flex items-center gap-2.5 font-sans text-base font-extrabold leading-tight">
                      <span className="min-w-0">{t.from.name}</span>
                      <span
                        aria-hidden="true"
                        className="flex-1 border-t-[1.5px] border-dashed border-forest/35"
                      />
                      <Icon
                        name="airport_shuttle"
                        className="text-lg text-teal"
                      />
                      <span
                        aria-hidden="true"
                        className="flex-1 border-t-[1.5px] border-dashed border-forest/35"
                      />
                      <span className="min-w-0 text-right">{t.to.name}</span>
                    </span>
                    <span className="font-serif text-2xl leading-[1.1]">
                      {t.title}
                    </span>
                    <span className="font-mono text-[11px] font-medium uppercase leading-none tracking-[.14em] text-muted">
                      {String(t.days).padStart(2, "0")} DAYS · {t.className}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <CompactFooter
        site={site}
        heading="Questions?"
        emphasis="We're one message away."
        extraBottomPadding
      />

      {/* Mobile / tablet booking bar */}
      <div
        role="region"
        aria-label="Book this tour"
        className="fixed inset-x-2.5 bottom-2.5 z-45 flex items-center gap-2.5 rounded-[22px] bg-forest/92 py-2.5 pl-[18px] pr-2.5 text-ivory shadow-[0_18px_40px_rgba(11,26,21,.35)] backdrop-blur-[16px] min-[1100px]:hidden"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="whitespace-nowrap font-mono text-[9.5px] font-medium leading-none tracking-[.18em] text-lime">
            <span className="max-[379px]:hidden">FROM · </span>PER PERSON
          </span>
          <span className="font-serif text-2xl leading-none">
            {fare.replace("From ", "")}
          </span>
        </span>
        <a
          href={whatsappHref(
            site.whatsappNumber,
            `Hi Greenway, I'm interested in the ${tour.title}`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp us"
          className="grid h-[50px] w-[50px] place-items-center rounded-full border border-ivory/30 text-ivory"
        >
          <Icon name="chat" className="text-[22px]" />
        </a>
        <Link
          href={enquireHref}
          data-route={`${tour.code} · ENQUIRY`}
          className="inline-flex h-[50px] items-center rounded-full bg-lime px-[22px] font-extrabold text-forest"
        >
          Enquire Now
        </Link>
      </div>
      <WhatsAppFab
        number={site.whatsappNumber}
        className="max-[1099px]:hidden"
      />
    </MotionScope>
  );
}
