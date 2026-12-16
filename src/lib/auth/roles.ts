/**
 * Staff roles and permissions for the console (/admin).
 * Shared by server and browser: the server enforces them (src/lib/auth/guard.ts);
 * the browser only hides what someone can't use.
 */

export const ROLES = ["super_admin", "admin", "consultant", "content_editor"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super admin",
  admin: "Admin",
  consultant: "Travel consultant",
  content_editor: "Content editor",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super_admin: "Everything, including system settings and admin accounts",
  admin: "Runs the business side: enquiries, tours, content, settings and staff",
  consultant: "Works enquiries: replies, quotes and bookings",
  content_editor: "Tours, website content and settings; no access to enquiries",
};

const ALL: Role[] = [...ROLES];
const MANAGERS: Role[] = ["super_admin", "admin"];
const CONTENT: Role[] = ["super_admin", "admin", "content_editor"];

const PERMISSIONS = {
  "dashboard.view": ALL,
  "enquiries.view": ["super_admin", "admin", "consultant"],
  "enquiries.export": MANAGERS,
  "enquiries.delete": MANAGERS,
  "tours.manage": CONTENT,
  "content.manage": CONTENT,
  "settings.manage": CONTENT,
  /** Who receives enquiry emails */
  "settings.notifications": MANAGERS,
  "newsletter.view": CONTENT,
  "newsletter.export": MANAGERS,
  "staff.manage": MANAGERS,
  "activity.view": MANAGERS,
  /** Sign-ins, failed sign-ins and other security events in the activity log */
  "activity.security": ["super_admin"],
  "system.manage": ["super_admin"],
  /** The holding page and the Launch button (Admin → Launch) */
  "launch.manage": MANAGERS,
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function can(role: string | null | undefined, permission: Permission): boolean {
  return isRole(role) && (PERMISSIONS[permission] as Role[]).includes(role);
}

/** Which roles `actor` may create, edit, disable or remove. Admins can't touch admins or super admins. */
export function manageableRoles(actor: string | null | undefined): Role[] {
  if (actor === "super_admin") return [...ROLES];
  if (actor === "admin") return ["consultant", "content_editor"];
  return [];
}

export function canManage(actor: string | null | undefined, target: string | null | undefined): boolean {
  return isRole(target) && manageableRoles(actor).includes(target);
}

/** Two-factor authentication is required for these roles before they can use the console. */
export function requiresTwoFactor(role: string | null | undefined): boolean {
  return role === "super_admin" || role === "admin";
}
