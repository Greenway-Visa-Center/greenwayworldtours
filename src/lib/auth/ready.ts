/**
 * Whether staff sign-in can run. In production Better Auth refuses to start without a real
 * BETTER_AUTH_SECRET (it throws on first use, which would crash the whole server function), so the
 * console checks this first and explains what's missing instead. Development uses Better Auth's
 * built-in default secret.
 */
export const authSecretOk = process.env.NODE_ENV !== "production" || (process.env.BETTER_AUTH_SECRET?.trim().length ?? 0) >= 32;
