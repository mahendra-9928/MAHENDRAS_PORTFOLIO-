import { readFile } from "node:fs/promises";
import path from "node:path";
import { checkSession, readState } from "@/lib/server";
import { read } from "@/lib/storage";
import { visibleData } from "@/lib/model";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const defaults = new Set(["office.webp", "portrait.webp", "resume.pdf"]);
const types: Record<string, string> = {
  pdf: "application/pdf",
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
};
export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const missing = () =>
    new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (!defaults.has(id) && !/^[a-f0-9-]{36}\.(webp|jpg|png|pdf)$/.test(id))
    return missing();
  const data = visibleData((await readState()).published);
  const visible = [
    data.portrait,
    data.aboutPhoto,
    data.resume,
    ...data.projects.flatMap((p) => [p.cover, ...p.gallery]),
  ].includes("/files/" + id);
  if (!visible && !(await checkSession(request, false))) return missing();
  const bytes = defaults.has(id)
    ? await readFile(path.join(process.cwd(), "lib", "assets", id))
    : (await read(id))?.data;
  if (!bytes) return missing();
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": types[id.split(".").pop()!],
      "content-disposition": id.endsWith(".pdf")
        ? 'attachment; filename="Resume.pdf"'
        : "inline",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cache-control": "private, no-store",
    },
  });
}
