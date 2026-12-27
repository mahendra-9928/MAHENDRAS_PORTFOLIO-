// An additional lock for the editor. A cookie alone cannot authorize writes.
export const duration = 60 * 60;
export function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || req.headers.get("sec-fetch-site") === "cross-site")
    return false;
  const host = req.headers.get("host");
  if (!host) return false;
  const expected =
    (local(req) && !process.env.VERCEL ? "http:" : "https:") + "//" + host;
  return origin === expected;
}
export function local(req: Request) {
  const url = new URL(req.url);
  return (
    !process.env.VERCEL &&
    url.protocol === "http:" &&
    ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
  );
}
function key(req: Request) {
  return local(req) ? "studio-local" : "__Host-portfolio-edit";
}
export function cookie(req: Request) {
  const prefix = key(req) + "=";
  const value = (req.headers.get("cookie") ?? "")
    .split(";")
    .map((x) => x.trim())
    .find((v) => v.startsWith(prefix))
    ?.slice(prefix.length);
  return value && /^[a-f0-9]{64}$/.test(value) ? value : "";
}
export function reply(req: Request, body: object, token = "") {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  headers.set(
    "Set-Cookie",
    key(req) +
      "=" +
      token +
      "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
      (token ? duration : 0) +
      (local(req) ? "" : "; Secure"),
  );
  return Response.json(body, { headers });
}
export function hex(bytes: Uint8Array) {
  return Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
}
export function random() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}
export async function digest(s: string) {
  return hex(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
  );
}
export async function payload(req: Request) {
  if (
    !sameSite(req) ||
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 2048
  )
    return null;
  const text = await req.text();
  if (text.length > 2048) return null;
  try {
    const value = JSON.parse(text);
    if (value?.action === "logout") return { action: "logout", password: "" };
    if (
      req.headers.get("x-portfolio-editor") !== "unlock" ||
      !["unlock", "setup"].includes(value.action) ||
      typeof value.password !== "string" ||
      value.password.length > 128
    )
      return null;
    return { action: String(value.action), password: String(value.password) };
  } catch {
    return null;
  }
}
