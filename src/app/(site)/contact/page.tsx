import type { Metadata } from "next";
import Link from "next/link";
import { getContactFaqs, getOfficeHours, getSiteSettings } from "@/lib/content";
import { TOPICS, type ContactMessage } from "@/lib/contact/schema";
import { breadcrumbLd, organizationLd } from "@/lib/seo";
import { directionsHref } from "@/lib/office";
import { whatsappHref } from "@/lib/site";
import { MotionScope } from "@/components/motion/MotionScope";
import { Words } from "@/components/motion/Words";
import { ContactForm } from "@/components/contact/ContactForm";
import { FaqList } from "@/components/tour/TourInteractive";
import { CompactFooter } from "@/components/layout/SiteFooter";
import { WhatsAppFab } from "@/components/layout/Floating";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Talk to Greenway World Tours — call, WhatsApp, email or send us a message. Tours across Sri Lanka, flights, hotels and visa help. We reply within 24 hours.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: PageProps<"/contact">) {
  const [site, sp, OFFICE_HOURS, FAQS] = await Promise.all([
    getSiteSettings(),
    searchParams,
    getOfficeHours(),
    getContactFaqs(),
  ]);
  // URL parameters are untrusted: accept only a known topic.
  const topic =
    typeof sp.topic === "string" &&
    (TOPICS as readonly string[]).includes(sp.topic)
      ? (sp.topic as ContactMessage["topic"])
      : undefined;
  const wa = whatsappHref(
    site.whatsappNumber,
    "Hi Greenway, I have a question",
  );
  const directions = directionsHref(site);
  const socials = site.socials.filter((s) => s.href);

  const channels = [
    {
      icon: "call",
      label: "CALL US",
      value: site.phoneDisplay,
      note: "Office hours",
      href: `tel:${site.phoneE164}`,
      external: false,
    },
    {
      icon: "chat",
      label: "WHATSAPP",
      value: "Chat with us",
      note: "Fastest reply",
      href: wa,
      external: true,
    },
    {
      icon: "mail",
      label: "EMAIL",
      value: site.email,
      note: "Reply within 24h",
      href: `mailto:${site.email}`,
      external: false,
    },
  ];

  return (
    <MotionScope className="relative min-h-screen overflow-x-clip bg-ivory">
      <JsonLd data={organizationLd(site)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <main id="main">
        <section className="relative overflow-hidden bg-[radial-gradient(80%_90%_at_80%_20%,#1F4537_0%,#10281F_50%,#0B1A15_100%)] px-[clamp(20px,4vw,56px)] pb-[clamp(110px,12vw,160px)] pt-[clamp(140px,18vh,190px)] text-ivory">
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
                  CONTACT
                </li>
              </ol>
            </nav>
            <h1
              data-wordin
              className="m-0 max-w-[14ch] font-serif text-[clamp(52px,8vw,128px)] font-normal leading-[.92] tracking-[-.025em]"
            >
              <Words
                mode="in"
                parts={[{ text: "Let’s talk " }, { text: "travel.", em: true }]}
              />
            </h1>
            <p
              data-reveal="200"
              className="m-0 max-w-[540px] text-[clamp(16px,1.3vw,19px)] leading-[1.6] text-ivory/80"
            >
              A question about a tour, a flight to book or a visa to sort? Real
              people in Sri Lanka, happy to help, call, WhatsApp, email or send
              us a message below.
            </p>
          </div>
        </section>

        {/* Quick channels overlap the hero edge. */}
        <section
          aria-label="Ways to reach us"
          className="relative z-[2] -mt-[clamp(64px,7vw,96px)] px-[clamp(20px,4vw,56px)]"
        >
          <ul className="site-container my-0 grid list-none grid-cols-1 gap-3 p-0 min-[640px]:grid-cols-3 min-[640px]:gap-4">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex h-full items-center gap-4 rounded-[22px] border border-forest/10 bg-paper p-[18px] text-forest shadow-[0_16px_40px_rgba(23,53,45,.12)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(23,53,45,.18)] min-[640px]:flex-col min-[640px]:items-start min-[640px]:p-6"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lime text-forest">
                    <Icon name={c.icon} className="text-[22px]" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">
                      {c.label}
                    </span>
                    <span className="font-serif text-[clamp(20px,1.8vw,26px)] leading-[1.15] [overflow-wrap:anywhere]">
                      {c.value.includes("@") ? (
                        <>
                          {c.value.split("@")[0]}@<wbr />
                          {c.value.split("@")[1]}
                        </>
                      ) : (
                        c.value
                      )}
                    </span>
                    <span className="text-[13px] text-muted">{c.note}</span>
                  </span>
                  <Icon
                    name="arrow_forward"
                    className="text-xl text-teal transition-transform group-hover:translate-x-0.5 min-[640px]:hidden"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Contact form and office details"
          className="px-[clamp(20px,4vw,56px)] py-[clamp(56px,7vw,100px)]"
        >
          <div className="site-container flex flex-wrap items-start gap-[clamp(24px,3vw,40px)]">
            <div className="min-w-0 flex-[1.6_1_520px] overflow-hidden rounded-[28px] bg-paper shadow-[0_24px_60px_rgba(23,53,45,.1)]">
              <div className="flex items-center justify-between gap-3 bg-forest px-[clamp(22px,3vw,40px)] py-3.5 font-mono text-[10px] font-medium leading-none tracking-[.2em] text-ivory">
                <span className="whitespace-nowrap">
                  <span className="max-[379px]:hidden">GREENWAY · </span>CONTACT
                  DESK
                </span>
                <span className="whitespace-nowrap text-lime">
                  REPLY &lt; 24H
                </span>
              </div>
              <ContactForm
                initialTopic={topic}
                turnstileSiteKey={
                  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined
                }
                whatsappHref={wa}
              />
            </div>

            <aside
              aria-label="Office details"
              className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 min-[1100px]:sticky min-[1100px]:top-28"
            >
              <div className="flex flex-col gap-5 rounded-[24px] bg-night p-[clamp(22px,2.4vw,30px)] text-ivory">
                <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-lime">
                  HEAD OFFICE · KURUNEGALA
                </span>
                <address className="font-serif text-[26px] not-italic leading-[1.2]">
                  {site.address.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <dl className="m-0 flex flex-col gap-2.5 border-t border-ivory/12 pt-4">
                  <dt className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-ivory/60">
                    OPENING HOURS · SRI LANKA TIME
                  </dt>
                  {OFFICE_HOURS.map(([d, h]) => (
                    <dd
                      key={d}
                      className="m-0 flex justify-between gap-4 text-[15px]"
                    >
                      <span className="text-ivory/75">{d}</span>
                      <span className="text-right font-mono text-[13px] font-semibold">
                        {h}
                      </span>
                    </dd>
                  ))}
                </dl>
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ivory/30 text-[15px] font-semibold hover:border-lime hover:text-lime"
                >
                  <Icon name="route" className="text-lg" />
                  Get directions
                </a>
              </div>

              <Link
                href="/plan-your-trip"
                data-route="CMB → YOUR TRIP"
                className="group flex items-center gap-4 rounded-[24px] bg-lime p-[clamp(20px,2.2vw,26px)] text-forest transition-transform duration-500 ease-out-expo hover:-translate-y-1"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-forest/70">
                    PLANNING A FULL TRIP?
                  </span>
                  <span className="font-serif text-[24px] leading-[1.15]">
                    Use the trip planner — get a tailored itinerary.
                  </span>
                </span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest text-lime transition-transform group-hover:translate-x-1">
                  <Icon name="arrow_forward" className="text-xl" />
                </span>
              </Link>

              {socials.length > 0 && (
                <div className="flex flex-col gap-3 rounded-[24px] border border-forest/10 bg-paper p-[clamp(20px,2.2vw,26px)]">
                  <span className="font-mono text-[10px] font-medium leading-none tracking-[.2em] text-muted">
                    FOLLOW THE JOURNEY
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-forest/20 px-3.5 py-2 font-mono text-[11px] font-medium leading-none tracking-[.12em] hover:border-forest hover:bg-forest hover:text-ivory"
                      >
                        {s.label.toUpperCase()}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </section>

        <section
          aria-labelledby="contact-faq-title"
          className="px-[clamp(20px,4vw,56px)] pb-[clamp(80px,9vw,140px)]"
        >
          <div className="site-container flex flex-wrap gap-[clamp(28px,5vw,80px)]">
            <div className="flex flex-[1_1_300px] flex-col gap-5">
              <Eyebrow no="FAQ">Before you ask</Eyebrow>
              <h2
                id="contact-faq-title"
                data-reveal
                className="m-0 font-serif text-[clamp(36px,4vw,60px)] font-normal leading-[1.02] tracking-[-.02em]"
              >
                Quick <em className="italic text-teal">answers.</em>
              </h2>
            </div>
            <div className="min-w-0 flex-[2_1_480px]">
              <FaqList faqs={FAQS} />
            </div>
          </div>
        </section>
      </main>
      <CompactFooter
        site={site}
        heading="Prefer to talk?"
        emphasis="We're one call away."
      />
      <WhatsAppFab number={site.whatsappNumber} />
    </MotionScope>
  );
}
