/**
 * `pnpm dev`: starts the local development database, then Next.js.
 *
 * Without DATABASE_URL (the usual local setup), this:
 *   1. opens the PGlite database in .data/pglite (an embedded PostgreSQL, nothing to install),
 *   2. applies any new migrations from drizzle/,
 *   3. serves it on 127.0.0.1:54329 so every Next.js process (and `pnpm admin`) shares ONE copy,
 *   4. starts `next dev` with LOCAL_DATABASE_URL pointing at it.
 * PGlite allows only one process to open its folder, which is why it's served this way.
 *
 * With DATABASE_URL in .env.local (e.g. a Neon development branch), it just starts `next dev`.
 * Extra arguments are passed to next, e.g. `pnpm dev -p 3200`.
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
const args = process.argv.slice(2);
const nextBin = path.resolve("node_modules/next/dist/bin/next");

/** Runs next dev; when it stops, awaits beforeExit (closing the database cleanly) before exiting. */
function startNext(env, beforeExit = async () => {}) {
  const child = spawn(process.execPath, [nextBin, "dev", ...args], { stdio: "inherit", env: { ...process.env, ...env } });
  child.on("exit", async (code) => {
    await beforeExit();
    process.exit(code ?? 0);
  });
  for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sig, () => child.kill(sig));
  return child;
}

const remote = process.env.DATABASE_URL?.trim();
if (remote) {
  console.log("▲ Database: DATABASE_URL from .env.local");
  startNext({});
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const { PGLiteSocketServer } = await import("@electric-sql/pglite-socket");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  const dir = path.resolve(".data/pglite");
  mkdirSync(dir, { recursive: true });
  const db = await PGlite.create(dir);
  await migrate(drizzle({ client: db }), { migrationsFolder: path.resolve("drizzle") });

  const port = Number(process.env.LOCAL_DB_PORT || 54329);
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 16 });
  try {
    await server.start();
  } catch (e) {
    console.error(`\n✗ Couldn't start the local database on port ${port}: ${e.message}`);
    console.error("  Is another `pnpm dev` for this project already running? Stop it first (only one may use .data/pglite).\n");
    process.exit(1);
  }
  console.log(`▲ Database: local PGlite (.data/pglite) on 127.0.0.1:${port}`);

  // Close the database cleanly before exiting: a hard stop mid-write can leave .data/pglite unreadable.
  const close = async () => {
    console.log("▲ Database: closing…");
    await server.stop().catch(() => {});
    await db.close().catch(() => {});
  };
  startNext({ LOCAL_DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres` }, close);
}
