import { Eyebrow } from "@/components/ui/Eyebrow";
import { Words } from "@/components/motion/Words";

export function Philosophy() {
  return (
    <section
      id="about"
      data-fp
      aria-labelledby="philosophy-title"
      className="relative scroll-mt-24 px-[clamp(20px,4vw,56px)] pb-[clamp(80px,9vw,140px)] pt-[clamp(64px,8vw,120px)]"
    >
      <div className="site-container flex flex-col gap-[clamp(36px,5vw,64px)]">
        <Eyebrow no="01">Our philosophy</Eyebrow>
        <h2
          id="philosophy-title"
          data-words
          className="m-0 max-w-[16ch] font-serif text-[clamp(46px,6.8vw,112px)] font-normal leading-[.98] tracking-[-.025em] text-balance"
        >
          <Words
            mode="scroll"
            emClassName="italic text-teal"
            parts={[
              { text: "Explore the world. Create memories that last " },
              { text: "forever.", em: true },
            ]}
          />
        </h2>
        <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-6 border-t border-forest/14 pt-8">
          <div
            data-reveal
            className="flex flex-col gap-2.5 font-mono text-xs font-medium leading-normal tracking-[.14em] text-muted"
          >
            <span>ORIGIN · COLOMBO, SRI LANKA</span>
            <span className="text-forest">06°55′N · 79°51′E</span>
          </div>
          <p
            data-reveal="120"
            className="m-0 flex-[0_1_560px] text-[clamp(17px,1.4vw,21px)] leading-[1.6] text-pretty"
          >
            <strong className="font-bold">
              Connecting People, Destinations and Opportunities.
            </strong>{" "}
            Built on the established Greenway name, we are a seamless bridge
            between Sri Lanka and the world. Island journeys for visitors, and
            flights, hotels and tailor-made trips for Sri Lankans heading out.
          </p>
        </div>
      </div>
    </section>
  );
}
