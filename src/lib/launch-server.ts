import "server-only";
import { unstable_cache } from "next/cache";
import { eq } from "drizzle-orm";
import { db, hasDb } from "@/lib/db";
import { siteContent } from "@/lib/db/schema";
import { CONTENT_TAG } from "@/lib/content";
import { launchSchema } from "@/lib/cms/schemas";
import { defaultLaunch, type LaunchState } from "@/lib/launch";

/** The launch state straight from the database (not cached): what the Launch button last set. */
export async function readLaunchFresh(fallback: LaunchState = defaultLaunch()): Promise<LaunchState> {
  if (!hasDb) return fallback;
  try {
    const [row] = await db.select({ value: siteContent.value }).from(siteContent).where(eq(siteContent.key, "launch")).limit(1);
    if (!row) return defaultLaunch();
    const parsed = launchSchema.safeParse(row.value);
    return parsed.success ? parsed.data : defaultLaunch();
  } catch (err) {
    console.error("[launch] read failed", (err as Error).message);
    return fallback;
  }
}

/** Cached for 30 s at most; the Launch page's buttons also clear it at once (tag "content"). */
const readLaunchCached = unstable_cache(() => readLaunchFresh(), ["launch-state"], { tags: [CONTENT_TAG], revalidate: 30 });

/**
 * The launch state for rendering a page. While the site is open the cached value is used
 * (no extra query per page view); while the holding page is on, it is read fresh, so the
 * moment Launch is pressed every new page load gets the website.
 */
export async function getLaunch(): Promise<LaunchState> {
  const cached = await readLaunchCached();
  if (cached.phase === "open") return cached;
  return readLaunchFresh(cached);
}
