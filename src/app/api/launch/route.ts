import { readLaunchFresh } from "@/lib/launch-server";

/*
 * Polled by open holding pages (every 30 s) and by the stage screen at the opening
 * ceremony (every 1.5 s), so they notice the moment staff press Launch.
 * Public and harmless: it only says whether the website is open.
 */

let memo: { at: number; body: string } | null = null;

export async function GET() {
  // Many screens polling at once share one database read per second.
  if (!memo || Date.now() - memo.at > 1000) {
    const s = await readLaunchFresh();
    memo = { at: Date.now(), body: JSON.stringify({ phase: s.phase, launchedAt: s.launchedAt, rehearsal: s.rehearsal }) };
  }
  return new Response(memo.body, {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex" },
  });
}
