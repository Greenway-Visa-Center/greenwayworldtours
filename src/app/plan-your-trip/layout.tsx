import { getContent, getSiteSettings } from "@/lib/content";
import { withDefaults } from "@/lib/festivals";
import { FestivalProvider } from "@/components/festive/FestivalProvider";
import { FestiveLayer } from "@/components/festive/FestiveSlots";
import { LaunchGate } from "@/components/launch/LaunchGate";

/**
 * The trip planner has its own header (outside the (site) layout), but the
 * festival layer still runs here, so a visitor who is mid-enquiry at
 * midnight on 31 December still gets the New Year finale.
 */
export default async function PlanLayout({ children }: LayoutProps<"/plan-your-trip">) {
  const [site, festivals] = await Promise.all([getSiteSettings(), getContent("festivals")]);
  return (
    <FestivalProvider config={withDefaults(festivals)}>
      <LaunchGate site={site}>{children}</LaunchGate>
      <FestiveLayer />
    </FestivalProvider>
  );
}
