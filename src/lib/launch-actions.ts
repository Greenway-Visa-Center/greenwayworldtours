"use server";

import { cookies } from "next/headers";
import { LAUNCH_PREVIEW_COOKIE } from "@/lib/launch";

/** Leave the staff preview: this browser sees the holding page again. Needs no sign-in (it only removes a cookie). */
export async function endLaunchPreview(): Promise<void> {
  (await cookies()).delete(LAUNCH_PREVIEW_COOKIE);
}
