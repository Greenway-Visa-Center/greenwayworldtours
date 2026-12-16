"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { logActivity } from "@/lib/audit";
import { assertPermission, ForbiddenError, type StaffUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { siteContent } from "@/lib/db/schema";
import { launchSchema } from "@/lib/cms/schemas";
import { CONTENT_TAG } from "@/lib/content";
import { readLaunchFresh } from "@/lib/launch-server";
import { LAUNCH_PREVIEW_COOKIE, type LaunchState } from "@/lib/launch";

/*
 * Admin → Launch. Every action checks "launch.manage" itself, saves the "launch"
 * site_content row, records it in the activity log and refreshes the website.
 */

export type LaunchResult = { ok: true; message: string; state: LaunchState } | { ok: false; error: string };

async function save(staff: StaffUser, next: LaunchState, action: string, summary: string): Promise<LaunchState> {
  const value = launchSchema.parse(next);
  const now = new Date();
  await db
    .insert(siteContent)
    .values({ key: "launch", value, updatedBy: staff.id, updatedAt: now })
    .onConflictDoUpdate({ target: siteContent.key, set: { value, updatedBy: staff.id, updatedAt: now } });
  await logActivity({ actorId: staff.id, action, summary, entityType: "content", entityId: "launch" });
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
  return value;
}

async function run(fn: (staff: StaffUser, current: LaunchState) => Promise<LaunchResult>): Promise<LaunchResult> {
  try {
    const staff = await assertPermission("launch.manage");
    return await fn(staff, await readLaunchFresh());
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[launch] action failed", (e as Error).message);
    return { ok: false, error: "Could not save. Please try again." };
  }
}

/** Hide the website behind the "Boarding soon" page. */
export async function turnOnHoldingPage(): Promise<LaunchResult> {
  return run(async (staff, cur) => {
    const state = await save(staff, { ...cur, phase: "holding", launchedAt: null }, "launch.holding", "Turned on the holding page");
    return { ok: true, message: "The holding page is on. Visitors now see “Boarding soon”.", state };
  });
}

/** The big moment: open the website and play the show on every open holding page. */
export async function launchWebsite(): Promise<LaunchResult> {
  return run(async (staff, cur) => {
    if (cur.phase !== "holding") return { ok: false, error: "The website is already open." };
    const state = await save(staff, { ...cur, phase: "open", launchedAt: new Date().toISOString() }, "launch.launch", "Launched the website");
    return { ok: true, message: "Launched! The website is open.", state };
  });
}

/** Stage screens play the show once, without opening the website. */
export async function rehearseShow(): Promise<LaunchResult> {
  return run(async (staff, cur) => {
    const state = await save(staff, { ...cur, rehearsal: new Date().toISOString() }, "launch.rehearse", "Played a launch rehearsal on the stage screens");
    return { ok: true, message: "Sent. Stage screens play the show within 2 seconds.", state };
  });
}

/** The opening day written on the holding page. */
export async function setOpeningDate(ymd: string): Promise<LaunchResult> {
  return run(async (staff, cur) => {
    const parsed = launchSchema.shape.openingDate.safeParse(ymd);
    if (!parsed.success) return { ok: false, error: "Choose a date." };
    const state = await save(staff, { ...cur, openingDate: parsed.data }, "launch.update", "Changed the opening date on the holding page");
    return { ok: true, message: "Saved.", state };
  });
}

/** Let this browser see the website while the public still sees the holding page. */
export async function startLaunchPreview(): Promise<LaunchResult> {
  return run(async (_staff, cur) => {
    (await cookies()).set(LAUNCH_PREVIEW_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return { ok: true, message: "Preview on. This browser sees the website.", state: cur };
  });
}
