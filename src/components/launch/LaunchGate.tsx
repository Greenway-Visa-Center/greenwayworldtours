import type { ReactNode } from "react";
import { cookies } from "next/headers";
import type { SiteSettings } from "@/content/types";
import { getLaunch } from "@/lib/launch-server";
import { LAUNCH_PREVIEW_COOKIE } from "@/lib/launch";
import { HoldingPage } from "./HoldingPage";
import { LaunchStage } from "./LaunchStage";

/**
 * Shows the website, or, while the holding page is on (Admin → Launch), the
 * "Boarding soon" page. Staff with the preview cookie see the website.
 */
export async function LaunchGate({ site, children }: { site: SiteSettings; children: ReactNode }) {
  const [launch, jar] = await Promise.all([getLaunch(), cookies()]);
  const preview = launch.phase === "holding" && jar.get(LAUNCH_PREVIEW_COOKIE)?.value === "1";
  const holding = launch.phase === "holding" && !preview;
  return (
    <LaunchStage phase={launch.phase} rehearsal={launch.rehearsal} holding={holding} preview={preview} openingDate={launch.openingDate}>
      {holding ? <HoldingPage site={site} openingDate={launch.openingDate} /> : children}
    </LaunchStage>
  );
}
