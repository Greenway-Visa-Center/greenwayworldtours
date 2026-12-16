import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth/guard";
import { getContentForEdit } from "@/lib/admin/content-server";
import { withDefaults, type FestivalsConfig } from "@/lib/festivals";
import { FestivalManager } from "@/components/admin/FestivalManager";
import { Notice, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Festivals" };

export default async function FestivalsPage() {
  await requirePermission("content.manage");
  const data = await getContentForEdit("festivals");

  return (
    <>
      <PageHeader
        code="10 · FESTIVALS"
        title="Festival"
        emphasis="themes"
        description="Give the website a festive look for Christmas, New Year and more. Switch a theme on now, or schedule it to start and end by itself (Sri Lanka time). Only one theme shows at a time, and visitors can always turn the effects off."
      />
      {data.invalid && <Notice tone="warn" className="mb-4">The saved festival settings don’t pass the current rules, so no theme is showing. Saving again fixes it.</Notice>}
      <FestivalManager initial={withDefaults(data.value as FestivalsConfig)} updated={data.updated} />
    </>
  );
}
