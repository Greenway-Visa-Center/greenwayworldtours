import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";
import { authSecretOk } from "@/lib/auth/ready";

// Better Auth endpoints: sign-in, sign-out, session, two-factor (see src/lib/auth/auth.ts)

// Without BETTER_AUTH_SECRET in production, answer clearly instead of letting Better Auth crash the server.
const notConfigured = () => Response.json({ message: "Staff sign-in isn't set up on this server yet." }, { status: 503 });

const handlers = authSecretOk ? toNextJsHandler(auth) : { GET: notConfigured, POST: notConfigured };

export const GET = handlers.GET;
export const POST = handlers.POST;
