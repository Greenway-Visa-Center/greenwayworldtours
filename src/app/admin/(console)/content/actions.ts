"use server";

import { revalidatePath, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { issuesToErrors } from "@/lib/cms/errors";
import { logActivity } from "@/lib/audit";
import { assertPermission, ForbiddenError } from "@/lib/auth/guard";
import type { Permission } from "@/lib/auth/roles";
import { db } from "@/lib/db";
import { siteContent } from "@/lib/db/schema";
import { CONTENT_SCHEMAS, isContentKey, type ContentKey } from "@/lib/cms/schemas";
import { CONTENT_TAG } from "@/lib/content";

/*
 * Saving website content and settings. The browser sends the whole value for one key; it is
 * checked against the same schema the website uses when reading it, so nothing invalid is stored.
 */

export type SaveResult = { ok: true; message: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

const LABELS: Record<ContentKey, string> = {
  site: "contact details",
  hours: "opening hours",
  notifications: "enquiry alert emails",
  system: "data retention",
  destinations: "destinations",
  abroad: "trips abroad",
  services: "services",
  experiences: "experiences",
  testimonials: "traveller stories",
  gallery: "gallery",
  stats: "departures board",
  contactFaqs: "contact page questions",
  group: "Our Group page",
  festivals: "festival themes",
  launch: "website launch",
};

function permissionFor(key: ContentKey): Permission {
  if (key === "notifications") return "settings.notifications";
  if (key === "system") return "system.manage";
  if (key === "launch") return "launch.manage";
  if (key === "site" || key === "hours") return "settings.manage";
  return "content.manage";
}

function changed() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

export async function saveContent(key: string, value: unknown): Promise<SaveResult> {
  if (!isContentKey(key)) return { ok: false, error: "Unknown section." };
  try {
    const staff = await assertPermission(permissionFor(key));
    const parsed = CONTENT_SCHEMAS[key].safeParse(value);
    if (!parsed.success) {
      return { ok: false, error: "Some fields need attention.", fieldErrors: issuesToErrors(parsed.error.issues) };
    }
    await db
      .insert(siteContent)
      .values({ key, value: parsed.data, updatedBy: staff.id, updatedAt: new Date() })
      .onConflictDoUpdate({ target: siteContent.key, set: { value: parsed.data, updatedBy: staff.id, updatedAt: new Date() } });
    await logActivity({ actorId: staff.id, action: "content.update", summary: `Updated ${LABELS[key]}`, entityType: "content", entityId: key });
    changed();
    return { ok: true, message: "Saved. The website is updated." };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[content] save failed", key, (e as Error).message);
    return { ok: false, error: "Could not save. Please try again." };
  }
}

/** Forget what was saved, so the website shows the built-in version again. */
export async function resetContent(key: string): Promise<SaveResult> {
  if (!isContentKey(key)) return { ok: false, error: "Unknown section." };
  try {
    const staff = await assertPermission(permissionFor(key));
    await db.delete(siteContent).where(eq(siteContent.key, key));
    await logActivity({ actorId: staff.id, action: "content.reset", summary: `Reset ${LABELS[key]} to the built-in version`, entityType: "content", entityId: key });
    changed();
    return { ok: true, message: "Reset to the built-in version." };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[content] reset failed", key, (e as Error).message);
    return { ok: false, error: "Could not reset. Please try again." };
  }
}
