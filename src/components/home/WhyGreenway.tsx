import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";

const mono = "font-mono text-[10px] leading-none";

/** Four passport stamps — the pillars of every Greenway journey. */
export function WhyGreenway() {
  return (
    <section
      data-fp
      aria-labelledby="why-title"
      className="relative bg-sage px-[clamp(20px,4vw,56px)] py-[clamp(80px,9vw,140px)]"
    >
      <div className="site-container flex flex-col gap-[clamp(48px,6vw,88px)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-[22px]">
            <Eyebrow no="02">Why Greenway</Eyebrow>
            <h2
              id="why-title"
              data-reveal
              className="m-0 max-w-[14ch] font-serif text-[clamp(40px,5vw,80px)] font-normal leading-none tracking-[-.02em]"
            >
              Four stamps in{" "}
              <em className="italic text-teal">every passport.</em>
            </h2>
          </div>
          <p
            data-reveal
            className="m-0 max-w-[380px] text-base leading-[1.6] text-muted"
          >
            What every Greenway journey is built on — whether you&apos;re
            landing in Colombo or leaving from it.
          </p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-10 gap-y-14">
          <Pillar
            title="Connecting People"
            text="Meaningful connections between travellers, local communities and cultures."
            stamp={
              <div
                data-stamp="0"
                className="stamp-ink relative grid h-44 w-44 -rotate-9 place-items-center rounded-full border-[3px] border-teal text-teal"
              >
                <div className="absolute inset-[9px] rounded-full border-[1.5px] border-dashed border-current" />
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span className={`${mono} font-semibold tracking-[.24em]`}>
                    GWT · ENTRY · 01
                  </span>
                  <span className="font-sans text-[17px] font-extrabold leading-[1.05] tracking-[.06em]">
                    CONNECTING
                    <br />
                    PEOPLE
                  </span>
                  <span className={`${mono} font-medium tracking-[.14em]`}>
                    ★ COLOMBO ★
                  </span>
                </div>
              </div>
            }
          />
          <Pillar
            title="Discovering Destinations"
            text="Inspiring destinations in Sri Lanka and around the world."
            stamp={
              <div
                data-stamp="120"
                className="stamp-ink relative mt-3.5 grid h-[150px] w-[200px] rotate-6 place-items-center rounded-[20px] border-[3px] border-moss text-moss"
              >
                <div className="absolute inset-[7px] rounded-[14px] border-[1.5px] border-current" />
                <div className="flex flex-col items-center gap-[7px] text-center">
                  <span className={`${mono} font-semibold tracking-[.24em]`}>
                    ARRIVED · 02
                  </span>
                  <span className="font-sans text-base font-extrabold leading-[1.05] tracking-[.06em]">
                    DISCOVERING
                    <br />
                    DESTINATIONS
                  </span>
                  <span className={`${mono} font-medium tracking-[.14em]`}>
                    SRI LANKA ✦ WORLD
                  </span>
                </div>
              </div>
            }
          />
          <Pillar
            title="Complete Travel Solutions"
            text="Flights, accommodation, transportation, tours and experiences, one team, one booking."
            stamp={
              <div
                data-stamp="240"
                className="stamp-ink relative grid h-44 w-44 -rotate-4 place-items-center rounded-full border-[3px] border-rust text-rust"
              >
                <div className="absolute inset-1.5 rounded-full border-[5px] border-double border-current" />
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <Icon name="flight" className="text-[22px]" />
                  <span className="font-sans text-[15px] font-extrabold leading-[1.05] tracking-[.06em]">
                    COMPLETE
                    <br />
                    TRAVEL
                    <br />
                    SOLUTIONS
                  </span>
                  <span className={`${mono} font-semibold tracking-[.24em]`}>
                    · 03 ·
                  </span>
                </div>
              </div>
            }
          />
          <Pillar
            title="Meaningful Experiences"
            text="Journeys that become lasting memories, long after you've unpacked."
            stamp={
              <div
                data-stamp="360"
                className="stamp-ink relative mt-2.5 grid h-[156px] w-[196px] rotate-8 place-items-center rounded-[50%] border-[3px] border-forest text-forest"
              >
                <div className="absolute inset-[9px] rounded-[50%] border-[1.5px] border-current" />
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span className={`${mono} font-semibold tracking-[.24em]`}>
                    VISA · 04
                  </span>
                  <span className="font-sans text-[15px] font-extrabold leading-[1.05] tracking-[.06em]">
                    MEANINGFUL
                    <br />
                    EXPERIENCES
                  </span>
                  <span className={`${mono} font-medium tracking-[.14em]`}>
                    VALID FOREVER
                  </span>
                </div>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}

function Pillar({
  title,
  text,
  stamp,
}: {
  title: string;
  text: string;
  stamp: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-7">
      <div aria-hidden="true">{stamp}</div>
      <div data-reveal className="flex flex-col gap-2.5">
        <h3 className="m-0 font-serif text-[30px] font-normal leading-[1.1]">
          {title}
        </h3>
        <p className="m-0 max-w-[34ch] text-[15px] leading-[1.6] text-muted">
          {text}
        </p>
      </div>
    </div>
  );
}
