import { getContent, getSiteSettings } from "@/lib/content";
import { withDefaults } from "@/lib/festivals";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CookieNotice } from "@/components/layout/Floating";
import { FestivalProvider } from "@/components/festive/FestivalProvider";
import { FestiveLayer } from "@/components/festive/FestiveSlots";

/** Shared chrome for the marketing pages (home, tours, tour detail, legal). */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, festivals] = await Promise.all([getSiteSettings(), getContent("festivals")]);
  return (
    <FestivalProvider config={withDefaults(festivals)}>
      <SiteHeader whatsapp={site.whatsappNumber} phoneDisplay={site.phoneDisplay} />
      {children}
      <CookieNotice />
      <FestiveLayer />
    </FestivalProvider>
  );
}
