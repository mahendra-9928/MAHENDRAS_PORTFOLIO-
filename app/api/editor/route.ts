import { z } from "zod";
import { allowWrite, fail, readRecord, save } from "@/lib/server";
import { schema } from "@/lib/model";
import { StaleVersion } from "@/lib/storage";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await allowWrite(req)))
    return fail("Editor locked. Please sign in again.", 403);
  if (Number(req.headers.get("content-length")) > 1500000)
    return fail("Your portfolio exceeds the text limit.", 413);
  const input = z
    .object({
      revision: z.number().int().nonnegative(),
      action: z.enum(["publish", "save", "discard"]),
      data: schema.optional(),
    })
    .safeParse(await req.json().catch(() => null));
  if (!input.success) {
    const issue = input.error.issues[0];
    return fail(issue.path.slice(1).join(" · ") + " — " + issue.message);
  }
  const { action, revision, data } = input.data;
  if (!data && action !== "discard") return fail("Portfolio data is required.");
  const { state: old, etag } = await readRecord();
  const conflict = () =>
    fail(
      "There is a newer version in another tab. Refresh before editing again.",
      409,
    );
  if (old.revision !== revision) return conflict();
  const published = action === "publish" ? data! : old.published;
  const draft = action === "save" ? data! : null;
  const live = JSON.stringify(published),
    pending = draft ? JSON.stringify(draft) : null;
  if (new TextEncoder().encode(live + (pending ?? "")).length > 1800000)
    return fail("Too much text. Shorten the project descriptions.", 413);
  const updated = Date.now();
  const next = { published, draft, updated, revision: revision + 1 };
  try {
    await save(next, etag);
  } catch (e) {
    return e instanceof StaleVersion
      ? conflict()
      : fail("Unable to save to your store. Please retry.", 503);
  }
  return Response.json(next, {
    headers: { "cache-control": "private, no-store" },
  });
}
