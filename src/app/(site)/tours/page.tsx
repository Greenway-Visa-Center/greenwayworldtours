import type { Metadata } from "next";
import Link from "next/link";
import {
  REGIONS,
  TOUR_CATEGORIES,
  type Region,
  type TourCategory,
} from "@/content/types";
import { getSiteSettings, getTours } from "@/lib/content";
import { breadcrumbLd } from "@/lib/seo";
import { MotionScope } from "@/components/motion/MotionScope";
import { Words } from "@/components/motion/Words";
import { ToursExplorer } from "@/components/tours/ToursExplorer";
import { CompactFooter } from "@/components/layout/SiteFooter";
import { WhatsAppFab } from "@/components/layout/Floating";
import { JsonLd } from "@/components/ui/JsonLd";

export const metadata: Metadata = {
  title: "Sri Lanka Tours — All departures",
  description:
    "Five signature private tours across Sri Lanka — culture, hill country, wildlife, the Ramayana trail and north-to-south journeys. Every route adjustable.",
  alternates: { canonical: "/tours" },
};

export default async function ToursPage({ searchParams }: PageProps<"/tours">) {
  const [tours, site, sp] = await Promise.all([
    getTours(),
    getSiteSettings(),
    searchParams,
  ]);
  // Only accept known values from the URL.
  const cat =
    typeof sp.cat === "string" && (TOUR_CATEGORIES as string[]).includes(sp.cat)
      ? (sp.cat as TourCategory)
      : "All";
  const region =
    typeof sp.region === "string" && (REGIONS as string[]).includes(sp.region)
      ? (sp.region as Region)
      : "All regions";

  return (
    <MotionScope className="relative min-h-screen overflow-x-clip bg-ivory">
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Tours", path: "/tours" },
        ])}
      />
      <main id="main">
        <section className="relative overflow-hidden bg-[radial-gradient(80%_90%_at_80%_20%,#1F4537_0%,#10281F_50%,#0B1A15_100%)] px-[clamp(20px,4vw,56px)] pb-[clamp(64px,8vw,110px)] pt-[clamp(140px,18vh,190px)] text-ivory">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            className="absolute right-0 top-[60px] h-[70%] w-[70%] opacity-55"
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
          <div className="site-container relative flex flex-col gap-6">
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
                  TOURS
                </li>
              </ol>
            </nav>
            <h1
              data-wordin
              className="m-0 max-w-[12ch] font-serif text-[clamp(56px,8vw,128px)] font-normal leading-[.92] tracking-[-.025em]"
            >
              <Words
                mode="in"
                parts={[{ text: "All " }, { text: "departures.", em: true }]}
              />
            </h1>
            <p
              data-reveal="200"
              className="m-0 max-w-[520px] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-ivory/80"
            >
              {tours.length === 5 ? "Five" : tours.length} signature journeys
              across Sri Lanka. Every one private, every one adjustable. Pick a
              route, or let us chart your own.
            </p>
          </div>
        </section>
        <ToursExplorer
          key={`${cat}|${region}`}
          tours={tours}
          initialCategory={cat}
          initialRegion={region}
        />
      </main>
      <CompactFooter
        site={site}
        heading="Not sure where to go?"
        emphasis="Ask us."
      />
      <WhatsAppFab number={site.whatsappNumber} />
    </MotionScope>
  );
}
