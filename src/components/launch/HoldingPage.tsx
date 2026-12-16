import type { SiteSettings } from "@/content/types";
import { openingLabels } from "@/lib/launch";
import { whatsappHref } from "@/lib/site";
import { Logo } from "@/components/layout/Logo";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { Icon } from "@/components/ui/Icon";
import { FlapText } from "./FlapText";

/**
 * "Boarding soon": shown instead of every public page while the holding page is on
 * (Admin → Launch). On the stage screen (?stage=1) the sign-up and contact links hide,
 * leaving the board and the headline for the room.
 */
export function HoldingPage({ site, openingDate }: { site: SiteSettings; openingDate: string }) {
  const opening = openingLabels(openingDate);
  const board = [
    { label: "Flight", value: "GW 0101", cells: 7 },
    { label: "Destination", value: "THE WORLD", cells: 9 },
    { label: "Departs", value: opening.board, cells: 6 },
  ];

  return (
    <main id="main" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[radial-gradient(90%_80%_at_50%_110%,#1F4537_0%,#0B1A15_65%)] text-ivory">
      {/* Not ready for search engines until the website opens. */}
      <meta name="robots" content="noindex" />
      <div aria-hidden="true" className="stars absolute inset-0 opacity-20" />

      <header className="relative flex items-center justify-between gap-4 px-[clamp(20px,4vw,56px)] pt-[clamp(20px,3vw,36px)]">
        <Logo size="md" accentSub />
        <span className="font-mono text-[11px] font-medium leading-[1.6] tracking-[.2em] text-ivory/60 max-[560px]:hidden">TERMINAL 1 · COLOMBO</span>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-[clamp(26px,4vh,44px)] px-5 py-12 text-center">
        <span className="font-mono text-[clamp(11px,1vw,13px)] font-medium tracking-[.3em] text-amber">MAIDEN DEPARTURE</span>

        {/* Departures board */}
        <div className="gw-stage-grow w-full max-w-[860px] rounded-[22px] border border-ivory/10 bg-night/70 p-[clamp(14px,2.2vw,26px)] shadow-[0_30px_80px_-40px_rgba(0,0,0,.8)] backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 text-left min-[760px]:flex min-[760px]:justify-between">
            {board.map((b) => (
              <div key={b.label} className="flex min-w-0 flex-col gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[.22em] text-ivory/50">{b.label}</span>
                <FlapText value={b.value} cells={b.cells} fromBlank className="font-mono text-[clamp(14px,1.9vw,24px)] font-semibold text-ivory" />
              </div>
            ))}
            <div className="flex min-w-0 flex-col gap-2">
              <span className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[.22em] text-ivory/50">
                Status <span aria-hidden="true" className="size-1.5 rounded-full bg-amber motion-safe:animate-pulse" />
              </span>
              <FlapText value="BOARDING SOON" cells={13} fromBlank className="font-mono text-[clamp(14px,1.9vw,24px)] font-semibold text-amber" />
            </div>
          </div>
        </div>

        <div className="flex max-w-[820px] flex-col items-center gap-4">
          <h1 className="m-0 font-serif text-[clamp(40px,6.4vw,96px)] font-normal leading-[.98] tracking-[-.02em]">
            Greenway World Tours
            <br />
            <em className="italic text-lime">
              is almost ready for <span className="whitespace-nowrap">take-off.</span>
            </em>
          </h1>
          <p className="m-0 max-w-[56ch] text-[clamp(15px,1.3vw,18px)] leading-relaxed text-ivory/80">
            Private, tailor-made Sri Lanka tours and complete travel solutions. Our new website opens on <strong className="font-bold text-ivory">{opening.long}</strong>.
          </p>
        </div>

        <div data-stage-hide className="flex w-full max-w-[460px] flex-col gap-5 text-left">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[.2em] text-lime">Be first on board</span>
            <span className="text-[14px] text-ivory/70">Leave your email and we&apos;ll tell you the moment we&apos;re open.</span>
          </div>
          <NewsletterForm />
        </div>

        <div data-stage-hide className="flex flex-wrap justify-center gap-3">
          <a
            href={whatsappHref(site.whatsappNumber, "Hi Greenway, I'd like to plan a trip")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 font-extrabold text-forest"
          >
            <Icon name="chat" className="text-xl" />
            WhatsApp us
          </a>
          <a href={`tel:${site.phoneE164}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-ivory/30 px-6 font-semibold">
            <Icon name="call" className="text-xl" />
            {site.phoneDisplay}
          </a>
        </div>
      </div>

      <footer className="relative px-5 pb-6 text-center font-mono text-[10px] tracking-[.2em] text-ivory/40">© {opening.year} GREENWAY WORLD TOURS · SRI LANKA</footer>
    </main>
  );
}
