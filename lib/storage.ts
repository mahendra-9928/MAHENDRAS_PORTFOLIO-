import { get, head, put, BlobPreconditionFailedError } from "@vercel/blob";
import { createHash, randomUUID } from "node:crypto";
import * as fs from "node:fs/promises";
import path from "node:path";

const local = process.env.PORTFOLIO_LOCAL === "1" && !process.env.VERCEL;
export function configured() {
  return (
    local || !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)
  );
}
const prefix = "mahendra-portfolio/v1/";
const localRoot = path.resolve(process.cwd(), ".portfolio-local");
function valid(key: string) {
  if (!/^[a-z0-9][a-z0-9.-]+$/.test(key))
    throw new Error("Invalid storage key.");
  if (!configured())
    throw new Error("Connect a private Blob store to save changes.");
}
type Stored = { data: Buffer; etag: string };
export async function read(key: string): Promise<Stored | null> {
  valid(key);
  if (local) {
    try {
      const data = await fs.readFile(path.join(localRoot, key));
      return { data, etag: createHash("sha256").update(data).digest("hex") };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }
  const result = await get(prefix + key, {
    access: "private",
    useCache: false,
    headers: { "Accept-Encoding": "identity", "Cache-Control": "no-cache" },
  });
  if (!result) return null;
  if (result.statusCode !== 200) throw new Error("Unexpected storage status.");
  const data = Buffer.from(await new Response(result.stream).arrayBuffer());
  // The internal version represents the exact bytes the editor read.
  return { data, etag: createHash("sha256").update(data).digest("hex") };
}
export class StaleVersion extends Error {}
// Undefined means unconditional overwrite. Null means create once. A string is a conditional write.
export async function write(
  key: string,
  data: Buffer | string,
  mime: string,
  etag?: string | null,
) {
  valid(key);
  if (local) {
    await fs.mkdir(localRoot, { recursive: true, mode: 0o700 });
    const dest = path.join(localRoot, key);
    const temp = dest + "." + randomUUID() + ".tmp";
    let lock;
    try {
      lock = await fs.open(dest + ".lock", "wx", 0o600);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "EEXIST")
        throw new StaleVersion();
      throw e;
    }
    try {
      if (etag !== undefined && ((await read(key))?.etag ?? null) !== etag)
        throw new StaleVersion();
      await fs.writeFile(temp, data, { mode: 0o600 });
      await fs.rename(temp, dest);
    } finally {
      await lock.close();
      await fs.rm(dest + ".lock", { force: true });
      await fs.rm(temp, { force: true });
    }
    return;
  }
  const upload = (ifMatch?: string) =>
    put(prefix + key, data, {
      access: "private",
      contentType: mime,
      addRandomSuffix: false,
      allowOverwrite: etag !== null,
      ...(ifMatch ? { ifMatch } : {}),
    });
  if (typeof etag === "string") {
    // Fetch the write token BEFORE rechecking the bytes. A later racing
    // write will fail ifMatch. Never overwrite unconditionally on conflict.
    const meta = await head(prefix + key);
    const token = meta.etag?.trim();
    if (!token || token === "*") throw new Error("Missing storage version.");
    const current = await read(key);
    if (current?.etag !== etag) throw new StaleVersion();
    const raw = token.replace(/^(?:W\/)?"([^"]+)"$/, "$1");
    for (const candidate of new Set([token, raw])) {
      if (!candidate || candidate === "*") continue;
      try {
        await upload(candidate);
        return;
      } catch (e) {
        if (!(e instanceof BlobPreconditionFailedError)) throw e;
      }
    }
    throw new StaleVersion();
  }
  try {
    await upload();
  } catch (e) {
    if (etag === null && (await read(key))) throw new StaleVersion();
    throw e;
  }
}
