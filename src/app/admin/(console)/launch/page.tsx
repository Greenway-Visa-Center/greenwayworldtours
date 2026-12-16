import type { Metadata } from "next";
import { cookies } from "next/headers";
import { requirePermission } from "@/lib/auth/guard";
import { readLaunchFresh } from "@/lib/launch-server";
import { LAUNCH_PREVIEW_COOKIE } from "@/lib/launch";
import { LaunchControl } from "@/components/admin/LaunchControl";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Launch" };

export default async function LaunchPage() {
  await requirePermission("launch.manage");
  const [state, jar] = await Promise.all([readLaunchFresh(), cookies()]);

  return (
    <>
      <PageHeader
        code="11 · LAUNCH"
        title="Website"
        emphasis="launch"
        description="Keep the website behind a “Boarding soon” page until the opening, then press Launch at the ceremony. Every screen showing the holding page plays the opening show and opens the website."
      />
      <LaunchControl initial={state} previewing={jar.get(LAUNCH_PREVIEW_COOKIE)?.value === "1"} />
    </>
  );
}
