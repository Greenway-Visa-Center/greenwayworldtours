import { getContent, getSiteSettings } from "@/lib/content";
import { withDefaults } from "@/lib/festivals";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CookieNotice } from "@/components/layout/Floating";
import { FestivalProvider } from "@/components/festive/FestivalProvider";
import { FestiveLayer } from "@/components/festive/FestiveSlots";
import { LaunchGate } from "@/components/launch/LaunchGate";

/** Shared chrome for the marketing pages (home, tours, tour detail, legal). */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, festivals] = await Promise.all([getSiteSettings(), getContent("festivals")]);
  return (
    <FestivalProvider config={withDefaults(festivals)}>
      <LaunchGate site={site}>
        <SiteHeader whatsapp={site.whatsappNumber} phoneDisplay={site.phoneDisplay} />
        {children}
      </LaunchGate>
      <CookieNotice />
      <FestiveLayer />
    </FestivalProvider>
  );
}
