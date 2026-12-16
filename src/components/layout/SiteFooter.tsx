import Link from "next/link";
import type { Service, SiteSettings } from "@/content/types";
import { whatsappHref } from "@/lib/site";
import { WorldMap } from "@/components/motion/WorldMap";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { FestiveFooter } from "@/components/festive/FestiveFooter";

/** Full footer (home page): newsletter, link columns, contact, giant wordmark. */
export function SiteFooter({ site, services }: { site: SiteSettings; services: Service[] }) {
  const cols = [
    {
      title: "EXPLORE",
      links: [
        { label: "Tours", href: "/tours" },
        { label: "Destinations", href: "/#destinations" },
        { label: "Plan Your Trip", href: "/plan-your-trip" },
        { label: "Travel stories", href: "/#stories" },
      ],
    },
    {
      title: "COMPANY",
      links: [
        { label: "About us", href: "/about" },
        { label: "Greenway Group", href: "/group" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy", href: "/privacy" },
      ],
    },
    {
      title: "SERVICES",
      links: services.map((s) => ({ label: s.title.replace(" & Transport", ""), href: "/#services" })),
    },
  ];
  const socials = [...site.socials.filter((s) => s.href), { label: "WhatsApp", href: whatsappHref(site.whatsappNumber) }];

  return (
    <footer id="contact" className="relative overflow-hidden bg-footer px-[clamp(20px,4vw,56px)] pb-7 pt-[clamp(72px,8vw,120px)] text-ivory max-[699px]:pb-28 has-[.gw-winter]:pb-[clamp(150px,13vw,190px)] max-[699px]:has-[.gw-winter]:pb-[150px]">
      <WorldMap className="opacity-90" />
      <FestiveFooter />
      <div className="site-container relative flex flex-col gap-16">
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-12">
          <div className="flex max-w-[440px] flex-[1_1_340px] flex-col gap-6">
            <Logo size="lg" accentSub />
            <p className="font-serif text-[28px] leading-[1.15]">
              Get travel inspiration in <em className="italic text-lime">your inbox.</em>
            </p>
            <NewsletterForm />
          </div>
          <div className="grid flex-[2_1_560px] grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-7 gap-y-9">
            {cols.map((col) => (
              <div key={col.title} className="flex flex-col gap-4">
                <span className="font-mono text-[10px] font-medium leading-none tracking-[.22em] text-lime">{col.title}</span>
                <ul className="flex list-none flex-col gap-1 p-0">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="inline-block py-1 text-[15px] text-ivory/85 transition-colors hover:text-lime">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex flex-col gap-4">
              <span className="font-mono text-[10px] font-medium leading-none tracking-[.22em] text-lime">CONTACT</span>
              <a href={`tel:${site.phoneE164}`} className="inline-block py-1 text-[15px] font-bold text-ivory hover:text-lime">
                {site.phoneDisplay}
              </a>
              <a href={`mailto:${site.email}`} className="inline-block py-1 [overflow-wrap:anywhere] text-sm text-ivory/85 hover:text-lime">
                {site.email.split("@")[0]}@<wbr />{site.email.split("@")[1]}
              </a>
              <address className="text-sm not-italic leading-normal text-ivory/70">
                {site.address.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="overflow-hidden whitespace-nowrap text-center font-sans text-[clamp(40px,12.6vw,230px)] font-extrabold min-[1024px]:text-[clamp(64px,15vw,230px)] leading-[.8] tracking-[.04em] text-transparent [-webkit-text-stroke:1px_rgba(183,223,98,.35)]"
        >
          GREENWAY
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory/12 pt-6 text-[13px] text-ivory/70">
          <span>© {new Date().getFullYear()} Greenway World Tours.</span>
          <div className="flex flex-wrap gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-ivory/20 px-3.5 py-2 font-mono text-[11px] font-medium leading-none tracking-[.12em] text-ivory transition-colors hover:border-lime hover:bg-lime hover:text-forest"
              >
                {s.label.toUpperCase()}
              </a>
            ))}
          </div>
          <span className="flex gap-4">
            <Link href="/privacy" className="inline-block py-1.5 hover:text-lime">Privacy</Link>
            <Link href="/terms" className="inline-block py-1.5 hover:text-lime">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

/** Compact footer used on inner pages. */
export function CompactFooter({
  site,
  heading,
  emphasis,
  extraBottomPadding = false,
}: {
  site: SiteSettings;
  heading: string;
  emphasis: string;
  extraBottomPadding?: boolean;
}) {
  return (
    <footer
      id="contact"
      className={`relative overflow-hidden bg-footer px-[clamp(20px,4vw,56px)] pt-14 text-ivory ${extraBottomPadding ? "pb-[110px] min-[1100px]:pb-7" : "pb-28 min-[700px]:pb-7"}`}
    >
      <WorldMap />
      <FestiveFooter variant="compact" />
      <div className="site-container relative flex flex-wrap items-center justify-between gap-6">
        <span className="font-serif text-[clamp(28px,3vw,40px)] leading-[1.05]">
          {heading} <em className="italic text-lime">{emphasis}</em>
        </span>
        <div className="flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
          <a href={`tel:${site.phoneE164}`} className="inline-block py-1 font-bold text-ivory hover:text-lime">
            {site.phoneDisplay}
          </a>
          <a href={`mailto:${site.email}`} className="inline-block py-1 [overflow-wrap:anywhere] text-ivory/85 hover:text-lime">
            {site.email.split("@")[0]}@<wbr />{site.email.split("@")[1]}
          </a>
        </div>
        <div className="flex basis-full flex-wrap justify-between gap-4 border-t border-ivory/12 pt-5 text-[13px] text-ivory/70">
          <span>© {new Date().getFullYear()} Greenway World Tours.</span>
          <span className="flex gap-4">
            <Link href="/privacy" className="inline-block py-1.5 hover:text-lime">Privacy</Link>
            <Link href="/terms" className="inline-block py-1.5 hover:text-lime">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
