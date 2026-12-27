import {
  adminReady,
  bindSession,
  checkSession,
  fail,
  matches,
  readRecord,
  SESSION,
} from "@/lib/server";
import { digest, duration, payload, random, reply } from "@/lib/unlock";
import { write } from "@/lib/storage";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A per-instance backstop. Use an edge rate-limit rule for a shared limit across Vercel instances.
const attempts = new Map<string, { until: number; count: number }>();
function client(req: Request) {
  return process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown"
    : "local";
}
export async function POST(req: Request) {
  const input = await payload(req);
  if (!input || input.action === "setup") return fail("Login required.", 403);
  if (!adminReady()) return fail("The editor is not configured.", 503);
  try {
    if (input.action === "logout") {
      const tag = await checkSession(req);
      if (tag)
        await write(
          SESSION,
          JSON.stringify({ hash: "", nonce: "", expires: 0 }),
          "application/json",
          tag,
        );
      return reply(req, { ok: true });
    }
    const now = Date.now(),
      ip = client(req);
    for (const [key, r] of attempts) if (r.until <= now) attempts.delete(key);
    const attempt = attempts.get(ip) ?? { until: now + 600000, count: 0 };
    if (attempt.count >= 6 || attempts.size > 5000)
      return fail("Too many attempts. Try again in 10 minutes.", 429);
    attempt.count++;
    attempts.set(ip, attempt);
    if (
      !matches(
        await digest(input.password),
        await digest(process.env.ADMIN_PASSWORD!),
      )
    )
      return fail("Incorrect password.", 401);
    attempts.delete(ip);
    const { state } = await readRecord();
    const token = random(),
      nonce = random(),
      expires = Date.now() + duration * 1000;
    await write(
      SESSION,
      JSON.stringify({
        hash: bindSession(token),
        nonce: await digest(nonce),
        expires,
      }),
      "application/json",
    );
    return reply(req, { state, nonce, expires }, token);
  } catch {
    return fail(
      "Storage is unavailable. Verify the private Blob connection and redeploy.",
      503,
    );
  }
}
