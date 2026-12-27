import { write } from "@/lib/storage";
import { allowWrite, fail } from "@/lib/server";
export const dynamic = "force-dynamic";
const limit = 4 * 1024 * 1024;
export async function POST(req: Request) {
  if (!(await allowWrite(req)))
    return fail("Only the owner can upload files.", 403);

  if (Number(req.headers.get("content-length")) > limit)
    return fail("Please choose a file up to 4 MB.", 413);
  const bytes = await req.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > limit)
    return fail("Choose a non-empty file up to 4 MB.", 413);
  const a = new Uint8Array(bytes);
  const head = String.fromCharCode(...a.slice(0, 12));
  const type = req.headers.get("content-type");
  let ext = "";
  if (type === "image/png" && head.startsWith("\x89PNG\r\n\x1a\n")) ext = "png";
  if (type === "image/jpeg" && a[0] === 255 && a[1] === 216 && a[2] === 255)
    ext = "jpg";
  if (
    type === "image/webp" &&
    head.startsWith("RIFF") &&
    head.slice(8) === "WEBP"
  )
    ext = "webp";
  if (type === "application/pdf" && head.startsWith("%PDF-")) ext = "pdf";
  if (!ext || !type) return fail("Use a valid JPG, PNG, WebP or PDF file.");
  const id = crypto.randomUUID() + "." + ext;
  try {
    await write(id, Buffer.from(bytes), type, null);
  } catch {
    return fail("Upload failed. Check the private store.", 503);
  }
  return Response.json(
    { url: "/files/" + id },
    { headers: { "cache-control": "no-store" } },
  );
}
