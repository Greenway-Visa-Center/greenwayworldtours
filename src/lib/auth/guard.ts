import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { auth } from "./auth";
import { authSecretOk } from "./ready";
import { can, isRole, requiresTwoFactor, type Permission, type Role } from "./roles";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  twoFactorEnabled: boolean;
  mustChangePassword: boolean;
  /** When this sign-in ends (midnight Sri Lanka time, ./staff-session.ts) */
  sessionExpiresAt: Date;
};

/** The signed-in staff member, or null. Cached for the duration of one request. */
export const getStaff = cache(async (): Promise<StaffUser | null> => {
  if (!hasDb || !authSecretOk) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  const u = session?.user;
  if (!u || u.banned || !isRole(u.role)) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
    mustChangePassword: Boolean(u.mustChangePassword),
    sessionExpiresAt: new Date(session.session.expiresAt),
  };
});

/** Account setup still needed before using the console: a new password and/or two-factor. */
export function pendingSetup(staff: StaffUser) {
  return {
    password: staff.mustChangePassword,
    twoFactor: requiresTwoFactor(staff.role) && !staff.twoFactorEnabled,
  };
}

/**
 * Pages: require a signed-in staff member.
 * Unless `allowSetup` is set (the My account page), unfinished setup redirects to /admin/account.
 */
export async function requireStaff(opts: { allowSetup?: boolean } = {}): Promise<StaffUser> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (!opts.allowSetup) {
    const setup = pendingSetup(staff);
    if (setup.password || setup.twoFactor) redirect("/admin/account");
  }
  return staff;
}

/** Pages: require a permission (./roles.ts). Without it, go back to the dashboard. */
export async function requirePermission(permission: Permission): Promise<StaffUser> {
  const staff = await requireStaff();
  if (!can(staff.role, permission)) redirect("/admin?denied=1");
  return staff;
}

export class ForbiddenError extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message);
  }
}

/**
 * Server actions and route handlers: same checks as the pages, but throws instead of redirecting.
 * Every admin action must call this itself; a page check alone does not protect an action.
 */
export async function assertPermission(permission: Permission): Promise<StaffUser> {
  const staff = await getStaff();
  if (!staff) throw new ForbiddenError("Your session has ended. Please sign in again.");
  const setup = pendingSetup(staff);
  if (setup.password || setup.twoFactor) throw new ForbiddenError("Finish setting up your account first.");
  if (!can(staff.role, permission)) throw new ForbiddenError();
  return staff;
}
