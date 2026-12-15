import type { Metadata } from "next";
import type { ImageRef } from "@/content/types";
import { getHomeContent, getSiteSettings, getTours } from "@/lib/content";
import { defaultOgImage, organizationLd } from "@/lib/seo";
import { MotionScope } from "@/components/motion/MotionScope";
import { FlightPath } from "@/components/motion/FlightPath";
import { Preloader } from "@/components/motion/Preloader";
import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppFab } from "@/components/layout/Floating";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WindowHero } from "@/components/home/WindowHero";
import { GlobeJourney } from "@/components/home/GlobeJourney";
import { Clouds } from "@/components/home/Clouds";
import { Philosophy } from "@/components/home/Philosophy";
import { WhyGreenway } from "@/components/home/WhyGreenway";
import { FeaturedTours } from "@/components/home/FeaturedTours";
import { Services } from "@/components/home/Services";
import { Experiences } from "@/components/home/Experiences";
import { StatsBoard } from "@/components/home/StatsBoard";
import { Stories } from "@/components/home/Stories";
import { Gallery } from "@/components/home/Gallery";
import { FinalCta } from "@/components/home/FinalCta";

/**
 * The view through the hero window: five window-seat shots, cross-fading.
 * Files: public/images/hero/1.jpg … 5.jpg (see public/images/README.md).
 */
const heroShots: ImageRef[] = [
  { slot: "hero/1", label: "Sigiriya from the air", alt: "Sigiriya Lion Rock seen from the air", c1: "#E8B97A", c2: "#3E6B4F" },
  { slot: "hero/2", label: "South coast", alt: "Waves and palm trees on Sri Lanka's south coast", c1: "#E39A62", c2: "#1F6F78" },
  { slot: "hero/3", label: "Tea estates in mist", alt: "Tea estates in the mist, hill country", c1: "#8DB39A", c2: "#1F4537" },
  { slot: "hero/4", label: "Kandy Lake at sunset", alt: "Sunset over Kandy Lake", c1: "#7FA08A", c2: "#24402F" },
  { slot: "hero/5", label: "Gregory Lake", alt: "Gregory Lake and the hills of Nuwara Eliya", c1: "#C29B5E", c2: "#24402F" },
];

export const metadata: Metadata = {
  title: { absolute: "Greenway World Tours — Travel beyond the ordinary" },
  alternates: { canonical: "/" },
  openGraph: { url: "/", images: [{ url: defaultOgImage(), width: 1200, height: 630 }] },
};

export default async function HomePage() {
  const [site, tours, home] = await Promise.all([getSiteSettings(), getTours(), getHomeContent()]);

  return (
    <MotionScope className="relative overflow-x-clip bg-ivory">
      <JsonLd data={organizationLd(site)} />
      <Preloader />
      <main id="main">
        <WindowHero shots={heroShots} />
        <GlobeJourney
          destinations={home.destinations}
          abroad={home.abroad}
          tours={tours.map((t) => ({ slug: t.slug, code: t.code, title: t.title, days: t.days, stops: t.stops.map((s) => [s.lon, s.lat] as [number, number]) }))}
        />
        <Clouds variant="hero" />
        <Philosophy />
        <WhyGreenway />
        <FeaturedTours tours={tours} destinations={home.destinations} abroad={home.abroad} />
        <Services services={home.services} />
        <Experiences experiences={home.experiences} />
        <StatsBoard stats={home.stats} />
        <Stories stories={home.testimonials} />
        <Gallery items={home.gallery} />
        <Clouds variant="cta" />
        <FinalCta whatsapp={site.whatsappNumber} />
      </main>
      <SiteFooter site={site} services={home.services} />
      <WhatsAppFab number={site.whatsappNumber} />
      <FlightPath />
    </MotionScope>
  );
}
