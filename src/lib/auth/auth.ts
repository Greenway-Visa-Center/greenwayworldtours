import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, twoFactor } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";
import { db, schema } from "@/lib/db";
import { logActivity } from "@/lib/audit";
import { checkFailedSignIns } from "./security-alerts";
import { MAX_SESSION_HOURS, staffSessionExpiry } from "./staff-session";
import { authSecretOk } from "./ready";

/*
 * Staff sign-in for the console (/admin).
 *
 * - Email and password only. Public sign-up is OFF: accounts are created with
 *   `pnpm admin create` (the first super admin) or from Admin → Staff.
 * - Roles live in ./roles.ts. The admin plugin adds the role and "banned" columns and
 *   server-side createUser, but its HTTP endpoints are switched off for every role (empty
 *   permissions below): staff are managed through our own server actions, which enforce
 *   "admins can't manage admins".
 * - Two-factor (authenticator app) is required for super admins and admins (./guard.ts).
 * - Sessions end at midnight Sri Lanka time (./staff-session.ts): staff sign in every morning.
 * - Not "server-only" so scripts can import it; only import it from server code.
 */

const ac = createAccessControl(defaultStatements);
const noAdminEndpoints = ac.newRole({ user: [], session: [] });

const turnstile = Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

function createAuth() {
  return betterAuth({
    appName: "Greenway World Tours",
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "pg", schema }),

    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },

    user: {
      additionalFields: {
        /** Set when an admin creates the account or resets the password; cleared when the person sets their own. */
        mustChangePassword: { type: "boolean", defaultValue: false, required: false, input: false },
      },
    },

    // Each session's end is fixed when it's created (databaseHooks below) and never extended.
    session: {
      expiresIn: MAX_SESSION_HOURS * 60 * 60,
      disableSessionRefresh: true,
    },

    // Slows down password guessing. "database" works on serverless, where memory isn't shared.
    rateLimit: { enabled: true, storage: "database", window: 60, max: 30 },

    advanced: {
      // Cookies are HTTPS-only in production; the __Secure- prefix is added automatically.
      useSecureCookies: process.env.NODE_ENV === "production",
      // Netlify passes the visitor's address in this header; used for rate limits and the activity log.
      ipAddress: { ipAddressHeaders: ["x-nf-client-connection-ip", "x-real-ip", "x-forwarded-for"] },
    },

    databaseHooks: {
      session: {
        create: {
          before: async (session) => ({ data: { ...session, expiresAt: staffSessionExpiry() } }),
          after: async (session) => {
            await logActivity({
              actorId: session.userId,
              action: "auth.sign_in",
              summary: "Signed in",
              security: true,
              details: { userAgent: session.userAgent?.slice(0, 300) ?? null },
            });
          },
        },
      },
    },

    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-in/email" && ctx.context.returned instanceof APIError) {
          const email = typeof ctx.body?.email === "string" ? ctx.body.email.toLowerCase().slice(0, 200) : "unknown";
          await logActivity({
            actorId: null,
            action: "auth.sign_in_failed",
            summary: `Failed sign-in for ${email}`,
            security: true,
            details: { email, reason: ctx.context.returned.message },
          });
          await checkFailedSignIns(email);
        }
      }),
    },

    plugins: [
      admin({
        ac,
        roles: {
          super_admin: noAdminEndpoints,
          admin: noAdminEndpoints,
          consultant: noAdminEndpoints,
          content_editor: noAdminEndpoints,
        },
        defaultRole: "consultant",
        adminRoles: [],
      }),
      twoFactor({
        issuer: "Greenway World Tours",
        backupCodeOptions: { amount: 8 },
      }),
      // Bot check on the staff login (same Turnstile keys as the public forms); off when keys are not set
      ...(turnstile
        ? [captcha({ provider: "cloudflare-turnstile", secretKey: process.env.TURNSTILE_SECRET_KEY!, endpoints: ["/sign-in/email"] })]
        : []),
      nextCookies(), // must stay last: lets server actions set the session cookie
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;

/**
 * Created only when sign-in can run. In production Better Auth rejects a missing secret as soon as
 * it is created, and that rejection would crash the whole server function, public pages included.
 * Without the secret, using `auth` throws a clear error instead; callers check `authSecretOk` first.
 */
export const auth: Auth = authSecretOk
  ? createAuth()
  : new Proxy({} as Auth, {
      get() {
        throw new Error("Staff sign-in isn't set up: set BETTER_AUTH_SECRET (at least 32 characters) and redeploy.");
      },
    });

export type Session = typeof auth.$Infer.Session;
