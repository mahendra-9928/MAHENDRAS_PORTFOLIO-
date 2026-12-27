import { createHmac, timingSafeEqual } from "node:crypto";
import { cookie, digest, sameSite } from "./unlock";
import { configured, read, write } from "./storage";
import { initial } from "./default";
import { schema, type State } from "./model";
import { cache } from "react";

export const fail = (error: string, status = 400) =>
  Response.json(
    { error },
    { status, headers: { "cache-control": "private, no-store" } },
  );
export const SESSION = "owner-session.json";
export const DOCUMENT = "portfolio.json";
export function adminReady() {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  return pw.trim().length >= 16 && pw.length <= 128 && configured();
}
export function matches(value: string, expected: string) {
  return (
    value.length === expected.length &&
    timingSafeEqual(Buffer.from(value, "utf8"), Buffer.from(expected, "utf8"))
  );
}
export function bindSession(token: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD!)
    .update("portfolio-session/v1:" + token)
    .digest("hex");
}
type Session = { hash: string; nonce: string; expires: number };
export async function checkSession(req: Request, mutation = true) {
  const token = cookie(req),
    nonce = req.headers.get("X-Portfolio-Editor") || "";
  if (
    !adminReady() ||
    !token ||
    (mutation && (!sameSite(req) || !/^[0-9a-f]{64}$/.test(nonce)))
  )
    return null;
  const current = await read(SESSION);
  if (!current) return null;
  const row = JSON.parse(current.data.toString()) as Session;
  if (row.expires <= Date.now() || !matches(bindSession(token), row.hash))
    return null;
  if (mutation && !matches(await digest(nonce), row.nonce)) return null;
  return current.etag;
}
export async function allowWrite(request: Request) {
  return !!(await checkSession(request));
}
export async function readRecord() {
  const data = configured() ? await read(DOCUMENT) : null;
  if (!data)
    return {
      state: {
        revision: 0,
        updated: 0,
        published: initial,
        draft: null,
      } as State,
      etag: null,
    };
  const value = JSON.parse(data.data.toString()) as State;
  if (!Number.isSafeInteger(value.revision) || value.revision < 1)
    throw new Error("Invalid portfolio record");
  const state: State = {
    published: schema.parse(value.published),
    draft: value.draft ? schema.parse(value.draft) : null,
    revision: value.revision,
    updated: value.updated,
  };
  return { state, etag: data.etag };
}
export const readState = cache(async () => (await readRecord()).state);
export async function save(state: State, etag: string | null) {
  await write(DOCUMENT, JSON.stringify(state), "application/json", etag);
}
