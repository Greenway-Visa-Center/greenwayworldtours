import type { Metadata } from "next";
import Link from "next/link";
import { getGroup, getSiteSettings } from "@/lib/content";
import {
  countWord,
  heritageYears,
  type GroupCompany,
} from "@/content/seed/group";
import { breadcrumbLd } from "@/lib/seo";
import { pad2 } from "@/lib/site";
import { MotionScope } from "@/components/motion/MotionScope";
import { Words } from "@/components/motion/Words";
import { SplitFlap } from "@/components/motion/SplitFlap";
import { CompactFooter } from "@/components/layout/SiteFooter";
import { WhatsAppFab } from "@/components/layout/Floating";
import { CompanyLogo } from "@/components/group/CompanyLogo";
import { TimelineTrack } from "@/components/group/TimelineTrack";
import { Cta } from "@/components/ui/Cta";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";

export async function generateMetadata(): Promise<Metadata> {
  const { founded, companies } = await getGroup();
  const list = companies.map((c) => c.name);
  return {
    title: "Greenway Group",
    description: `Greenway Group of companies in Kurunegala, since ${founded}: ${list.slice(0, -1).join(", ")} and ${list.at(-1)}.`,
    alternates: { canonical: "/group" },
  };
}

const mono = "font-mono text-[10px] font-medium leading-none tracking-[.2em]";
const Cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default async function GroupPage() {
  const [site, group] = await Promise.all([getSiteSettings(), getGroup()]);
  const {
    founded: GROUP_FOUNDED,
    chairman,
    companies: groupCompanies,
    milestones: groupMilestones,
  } = group;
  const companyCountWord = countWord(groupCompanies.length);
  const years = heritageYears(GROUP_FOUNDED);
  const facts: [string, string, string][] = [
    ["EST", `The year Greenway Agencies opened`, String(GROUP_FOUNDED)],
    ["YRS", "Years serving Kurunegala families", `${years}+`],
    ["COS", "Companies in the group", pad2(groupCompanies.length)],
    ["LIC", "SLBFE foreign employment licence No.", "788"],
  ];

  return (
    <MotionScope className="relative min-h-screen overflow-x-clip bg-ivory">
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Greenway Group", path: "/group" },
        ])}
      />
      <main id="main">
        {/* ------------------------------------------------------------ Hero */}
        <section className="relative overflow-hidden bg-night px-[clamp(20px,4vw,56px)] pb-[clamp(72px,9vw,130px)] pt-[clamp(140px,18vh,190px)] text-ivory">
          <LogoBackdrop companies={groupCompanies} />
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
                  <li>
                    <Link
                      href="/about"
                      className="-my-2 inline-block py-2 hover:text-lime"
                    >
                      ABOUT
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-lime">
                    GREENWAY GROUP
                  </li>
                </ol>
              </nav>
              <span
                data-reveal
                className="font-mono text-xs font-medium tracking-[.22em] text-amber"
              >
                GREENWAY GROUP OF COMPANIES · SINCE {GROUP_FOUNDED}
              </span>
              <h1
                data-wordin
                className="m-0 max-w-[13ch] font-serif text-[clamp(52px,7.4vw,120px)] font-normal leading-[.92] tracking-[-.025em]"
              >
                <Words
                  mode="in"
                  parts={[
                    { text: `${Cap(companyCountWord)} companies, ` },
                    { text: "one family name.", em: true },
                  ]}
                />
              </h1>
              <p
                data-reveal="200"
                className="m-0 max-w-[540px] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-ivory/80"
              >
                What began in {GROUP_FOUNDED} as one foreign employment agency
                in Kurunegala has grown into a group serving families in work,
                land, education, training and travel.
              </p>
            </div>
            {/* Logo wall: tap a company to jump to its card. */}
            <ul
              data-stagger="70"
              className="m-0 grid list-none grid-cols-3 gap-3 p-0 max-[1023px]:hidden"
            >
              {groupCompanies.map((c) => (
                <li key={c.slug}>
                  <a
                    href={`#${c.slug}`}
                    className={`flex h-full flex-col items-center gap-2.5 rounded-[20px] border p-3 text-center transition-colors ${c.current ? "border-lime bg-lime/10" : "border-ivory/12 bg-ivory/[.05] hover:bg-ivory/10"}`}
                  >
                    <CompanyLogo
                      company={c}
                      sizes="140px"
                      className="aspect-square w-full"
                      textClassName="text-[26px]"
                    />
                    <span className="text-[12.5px] font-semibold leading-tight">
                      {c.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* -------------------------------------------------------- Overview */}
        <section
          aria-labelledby="overview-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-col gap-[clamp(40px,5vw,64px)]">
            <Eyebrow no="01">Who we are</Eyebrow>
            <h2
              id="overview-title"
              data-words
              className="m-0 max-w-[18ch] font-serif text-[clamp(40px,5.6vw,92px)] font-normal leading-[.98] tracking-[-.025em] text-balance"
            >
              <Words
                mode="scroll"
                emClassName="italic text-teal"
                parts={[
                  { text: "Rooted in Kurunegala for " },
                  { text: "four decades.", em: true },
                ]}
              />
            </h2>
            <div className="grid items-start gap-[clamp(32px,5vw,72px)] min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex flex-col gap-5 text-[clamp(16px,1.25vw,18px)] leading-[1.7] text-pretty">
                <p data-reveal className="m-0">
                  Greenway started by helping Sri Lankan workers find safe,
                  well-paid jobs abroad. Over the years the same people built
                  new companies around what families in the area kept asking
                  for: land to build a home, good schools, practical training,
                  honest help with visas. And now, travel.
                </p>
                <p data-reveal="100" className="m-0 text-muted">
                  Each company runs on its own, but they share one name and one
                  way of working. Whichever Greenway company you deal with,
                  you&apos;re dealing with a group that has been accountable to
                  its neighbours for more than {years} years.
                </p>
              </div>
              <div
                data-reveal="120"
                className="rounded-[24px] border border-ivory/8 bg-board p-[clamp(14px,2vw,24px)] text-ivory"
              >
                <div
                  aria-hidden="true"
                  className={`${mono} grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-ivory/10 px-1 pb-3 text-ivory/60 min-[640px]:grid-cols-[56px_minmax(0,1fr)_auto]`}
                >
                  <span className="max-[639px]:hidden">CODE</span>
                  <span>GREENWAY GROUP</span>
                  <span className="text-right">VALUE</span>
                </div>
                <dl className="m-0">
                  {facts.map(([code, label, value]) => (
                    <div
                      key={code}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-ivory/7 px-1 py-4 last:border-b-0 min-[640px]:grid-cols-[56px_minmax(0,1fr)_auto]"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs tracking-[.08em] text-lime max-[639px]:hidden"
                      >
                        {code}
                      </span>
                      <dt className="font-mono text-[13px] font-semibold uppercase leading-tight tracking-[.06em]">
                        {label}
                      </dt>
                      <dd className="m-0">
                        <SplitFlap
                          value={value}
                          className="font-mono text-[clamp(20px,2.6vw,34px)] font-semibold leading-none"
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- Companies */}
        <section
          aria-labelledby="companies-title"
          className="bg-sage px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-col gap-[clamp(36px,5vw,56px)]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-[22px]">
                <Eyebrow no="02">Our companies</Eyebrow>
                <h2
                  id="companies-title"
                  data-reveal
                  className="m-0 font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
                >
                  Meet the{" "}
                  <em className="italic text-teal">Greenway family.</em>
                </h2>
              </div>
              <p
                data-reveal
                className="m-0 max-w-[400px] text-base leading-[1.6] text-muted"
              >
                Work, land, schools, training, visas and travel — each company
                grew out of what local families needed next.
              </p>
            </div>
            <ul
              data-stagger="80"
              className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-5 p-0"
            >
              {groupCompanies.map((c, i) => (
                <li key={c.slug} id={c.slug} className="scroll-mt-28">
                  <article
                    className={`relative flex h-full flex-col overflow-hidden rounded-[22px] bg-paper transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_26px_44px_rgba(23,53,45,.16)] ${
                      c.current
                        ? "shadow-[0_0_0_2.5px_#B7DF62,0_18px_36px_rgba(23,53,45,.14)]"
                        : "shadow-[0_10px_24px_rgba(23,53,45,.07)]"
                    }`}
                  >
                    <div
                      className={`${mono} flex items-center justify-between gap-3 px-5 py-3 ${c.current ? "bg-lime text-forest" : "bg-forest text-ivory"}`}
                    >
                      <span>GATE {pad2(i + 1)}</span>
                      <span className={c.current ? "" : "text-lime"}>
                        {c.current
                          ? "YOU'RE HERE"
                          : (c.since ?? "GREENWAY GROUP").toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-4 p-[clamp(20px,2.2vw,26px)]">
                      <div className="flex items-center gap-4">
                        <CompanyLogo
                          company={c}
                          sizes="80px"
                          className="h-[72px] w-[72px]"
                          textClassName="text-xl"
                        />
                        <div className="flex min-w-0 flex-col gap-1.5">
                          <h3 className="m-0 font-serif text-[26px] font-normal leading-[1.08]">
                            {c.name}
                          </h3>
                          <span className={`${mono} text-teal`}>
                            {c.kind.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <p className="m-0 text-[15px] leading-[1.6] text-muted">
                        {c.summary}
                      </p>
                      {c.highlights.length > 0 && (
                        <ul className="m-0 flex list-none flex-col gap-2 p-0">
                          {c.highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-start gap-2.5 text-sm font-semibold leading-snug"
                            >
                              <Icon
                                name="check"
                                className="mt-px text-base text-teal"
                              />
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                      {c.link && (
                        <div className="mt-auto border-t border-dashed border-forest/20 pt-4">
                          {c.link.external ? (
                            <a
                              href={c.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-bold hover:text-teal"
                            >
                              {c.link.label}
                              <Icon
                                name="arrow_forward"
                                className="-rotate-45 text-lg"
                              />
                              <span className="sr-only">
                                {" "}
                                (opens in a new tab)
                              </span>
                            </a>
                          ) : (
                            <Link
                              href={c.link.href}
                              className="inline-flex items-center gap-1.5 font-bold hover:text-teal"
                            >
                              {c.link.label}
                              <Icon name="arrow_forward" className="text-lg" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------------------------------------- History */}
        <section
          aria-labelledby="history-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container grid gap-[clamp(40px,6vw,96px)] min-[1024px]:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
            <div className="flex flex-col gap-6 min-[1024px]:sticky min-[1024px]:top-32 min-[1024px]:self-start">
              <Eyebrow no="03">Our history</Eyebrow>
              <h2
                id="history-title"
                data-reveal
                className="m-0 font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
              >
                {Cap(numberWord(years))} years,{" "}
                <em className="italic text-teal">step by step.</em>
              </h2>
              <p
                data-reveal
                className="m-0 max-w-[420px] text-base leading-[1.6] text-muted"
              >
                From a single office on Colombo Road to {companyCountWord}{" "}
                companies, each new step grew out of what local families needed
                next.
              </p>
            </div>
            <TimelineTrack>
              <ol className="m-0 flex list-none flex-col gap-[clamp(32px,4vw,52px)] p-0">
                {groupMilestones.map((m, i) => {
                  const last = i === groupMilestones.length - 1;
                  return (
                    <li key={m.when + m.title} data-reveal className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[31px] top-2 h-3.5 w-3.5 rounded-full border-[3px] border-ivory min-[768px]:-left-[39px] ${last ? "bg-amber" : "bg-forest"}`}
                      />
                      <span className="font-mono text-[clamp(22px,2.4vw,30px)] font-semibold leading-none tracking-[.04em] text-teal">
                        {m.when.toUpperCase()}
                      </span>
                      <h3 className="mb-0 mt-2.5 font-serif text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.15]">
                        {m.title}
                      </h3>
                      <p className="mb-0 mt-2 max-w-[56ch] text-[15px] leading-[1.65] text-muted">
                        {m.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </TimelineTrack>
          </div>
        </section>

        {/* -------------------------------------------------------- Chairman */}
        <section
          aria-label="A message from our chairman"
          className="bg-night px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)] text-ivory"
        >
          <figure
            data-reveal
            className="site-container m-0 grid items-center gap-[clamp(32px,5vw,80px)] min-[900px]:grid-cols-[minmax(0,.55fr)_minmax(0,1.45fr)]"
          >
            <div className="relative mx-auto w-full max-w-[340px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[24px]">
                <Photo
                  image={{
                    slot: "group/chairman",
                    label: chairman.name,
                    alt: `${chairman.name}, ${chairman.role}`,
                    c1: "#E2B67B",
                    c2: "#1F4537",
                  }}
                  sizes="340px"
                  tone="light"
                  tagClassName="left-3 bottom-3"
                />
              </div>
              <div
                aria-hidden="true"
                data-stamp="300"
                className="stamp-ink absolute -right-6 -top-6 grid h-[110px] w-[110px] rotate-12 place-items-center rounded-full border-[3px] border-lime text-lime"
              >
                <div className="absolute inset-[6px] rounded-full border-[1.5px] border-dashed border-current" />
                <span className="text-center font-mono text-[9px] font-semibold leading-[1.5] tracking-[.18em]">
                  CHAIRMAN
                  <br />
                  <span className="font-sans text-lg font-extrabold tracking-[.04em]">
                    {GROUP_FOUNDED}
                  </span>
                  <br />
                  GREENWAY
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-7">
              <span
                aria-hidden="true"
                className="h-[.5em] font-serif text-[clamp(110px,12vw,180px)] leading-[.75] text-lime"
              >
                “
              </span>
              <blockquote className="m-0 font-serif text-[clamp(28px,3.4vw,52px)] font-normal leading-[1.15] tracking-[-.01em] text-balance">
                {chairman.quote}
              </blockquote>
              <figcaption className="flex flex-col gap-1.5 border-t border-ivory/15 pt-5">
                <strong className="font-serif text-2xl font-normal">
                  {chairman.name}
                </strong>
                <span className={`${mono} text-ivory/60`}>
                  {chairman.role.toUpperCase()}
                </span>
              </figcaption>
            </div>
          </figure>
        </section>

        {/* ------------------------------------------------------------- CTA */}
        <section
          aria-labelledby="group-cta-title"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(72px,8vw,120px)]"
        >
          <div
            data-reveal
            className="site-container relative overflow-hidden rounded-[30px] bg-forest px-[clamp(24px,5vw,72px)] py-[clamp(40px,6vw,80px)] text-ivory"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 600 200"
              preserveAspectRatio="none"
              className="absolute inset-y-0 right-0 h-full w-[60%] opacity-40"
            >
              <path
                d="M0 190 C 200 180, 320 80, 600 10"
                fill="none"
                stroke="#B7DF62"
                strokeWidth="1.4"
                strokeDasharray="4 8"
              />
            </svg>
            <div className="relative flex flex-wrap items-end justify-between gap-8">
              <div className="flex max-w-[620px] flex-col gap-4">
                <span className={`${mono} text-lime`}>
                  GREENWAY WORLD TOURS · GATE{" "}
                  {pad2(groupCompanies.findIndex((c) => c.current) + 1)}
                </span>
                <h2
                  id="group-cta-title"
                  className="m-0 font-serif text-[clamp(36px,4.4vw,64px)] font-normal leading-[1.02] tracking-[-.02em]"
                >
                  Planning a trip?{" "}
                  <em className="italic text-lime">
                    You&apos;re in the right place.
                  </em>
                </h2>
                <p className="m-0 leading-[1.6] text-ivory/80">
                  Island journeys for visitors, trips abroad for Sri Lankans —
                  with the Greenway name behind every booking.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Cta href="/plan-your-trip" route="KUR → YOUR TRIP" size="md">
                  Plan your trip
                </Cta>
                <Link
                  href="/about"
                  className="inline-flex h-[52px] items-center rounded-full border border-ivory/30 px-6 text-[15px] font-semibold hover:border-lime hover:text-lime"
                >
                  About Greenway World Tours
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <CompactFooter
        site={site}
        heading="One family name."
        emphasis="Many ways to help."
      />
      <WhatsAppFab number={site.whatsappNumber} />
    </MotionScope>
  );
}

function numberWord(n: number): string {
  const words: Record<number, string> = {
    40: "forty",
    41: "forty-one",
    42: "forty-two",
    43: "forty-three",
    44: "forty-four",
    45: "forty-five",
  };
  return words[n] ?? String(n);
}

/** Faint, tilted pattern of company logo tiles behind the hero (decorative). */
function LogoBackdrop({
  companies: groupCompanies,
}: {
  companies: GroupCompany[];
}) {
  const cols = 9;
  const rows = 6;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute left-1/2 top-1/2 grid w-[1500px] -translate-x-1/2 -translate-y-1/2 -rotate-12 gap-5 opacity-[.09] grayscale min-[768px]:w-[1900px] min-[768px]:gap-7"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => {
          const row = Math.floor(i / cols);
          const c = groupCompanies[(i + row * 2) % groupCompanies.length];
          return (
            <CompanyLogo
              key={i}
              company={c}
              sizes="200px"
              className="aspect-square w-full rounded-[22px]"
              textClassName="text-4xl"
            />
          );
        })}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,26,21,.55)_0%,rgba(11,26,21,.85)_100%)] min-[1024px]:bg-[linear-gradient(90deg,rgba(11,26,21,.92)_0%,rgba(11,26,21,.7)_50%,rgba(11,26,21,.35)_100%)]" />
    </div>
  );
}
