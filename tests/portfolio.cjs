// Run against the production build with a temporary, isolated local store.
// This does not contact Vercel, read the developer's secrets, or edit real content.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const root = process.cwd();
const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-test-"));
const origin = "https://example.test";
const password = randomUUID() + randomUUID();
async function test() {
  process.chdir(testDir);
  fs.cpSync(path.join(root, "lib/assets"), path.join(testDir, "lib/assets"), {
    recursive: true,
  });
  for (const key of [
    "VERCEL",
    "BLOB_READ_WRITE_TOKEN",
    "BLOB_STORE_ID",
    "VERCEL_OIDC_TOKEN",
    "ADMIN_PASSWORD",
  ])
    delete process.env[key];
  process.env.PORTFOLIO_LOCAL = "1";
  function route(key) {
    return require(path.join(root, ".next/server/app", key, "route.js"))
      .routeModule.userland;
  }
  const { POST: access } = route("api/access"),
    { POST: save } = route("api/editor"),
    { POST: upload } = route("api/upload"),
    { GET: file } = route("files/[id]");
  function request(
    body,
    nonce = "unlock",
    cookie = "",
    type = "application/json",
    ref = origin,
  ) {
    return new Request(origin + "/api/access", {
      method: "POST",
      headers: {
        host: "example.test",
        origin: ref,
        "X-Portfolio-Editor": nonce,
        cookie,
        "content-type": type,
      },
      body: type === "application/json" ? JSON.stringify(body) : body,
    });
  }
  const readFile = (url, cookie = "") =>
    file(new Request(origin + url, { headers: { cookie } }), {
      params: Promise.resolve({ id: url.split("/").pop() }),
    });
  const login = (pw = password) =>
    access(request({ action: "unlock", password: pw }));
  assert.equal((await login()).status, 503);
  process.env.ADMIN_PASSWORD = password;
  assert.equal(
    (await access(request({ action: "setup", password }))).status,
    403,
  );
  assert.equal((await login("incorrect")).status, 401);
  assert.equal((await save(request({}))).status, 403);
  assert.equal((await upload(request("x"))).status, 403);
  const initial = await login();
  assert.equal(initial.status, 200);
  const cookieLine = initial.headers.get("set-cookie");
  for (const property of [
    "HttpOnly",
    "SameSite=Strict",
    "Secure",
    "__Host-portfolio-edit",
  ])
    assert.ok(cookieLine.includes(property));
  const cookie = cookieLine.split(";")[0];
  const { nonce, state } = await initial.json();
  const data = state.published;
  assert.equal(data.projects.length, 6);
  assert.equal(
    (await readFile(data.portrait)).headers.get("content-type"),
    "image/webp",
  );
  assert.equal(
    (await readFile(data.resume)).headers.get("content-type"),
    "application/pdf",
  );
  const publish = (action, revision) =>
    save(request({ action, revision, data }, nonce, cookie));
  assert.equal((await save(request({}, "invalid", cookie))).status, 403);
  assert.equal(
    (
      await save(
        request({}, nonce, cookie, "application/json", "https://another.test"),
      )
    ).status,
    403,
  );
  assert.equal(
    (await upload(request("invalid", nonce, cookie, "image/png"))).status,
    400,
  );
  const img = fs.readFileSync(path.join(root, "public/images/ev.webp"));
  const uploadResult = await upload(request(img, nonce, cookie, "image/webp"));
  assert.equal(uploadResult.status, 200);
  const { url } = await uploadResult.json();
  data.projects.unshift({
    ...data.projects[0],
    id: randomUUID(),
    title: "Local example",
    cover: url,
  });
  assert.equal((await publish("save", 0)).status, 200);
  assert.equal((await readFile(url)).status, 404);
  assert.equal((await readFile(url, cookie)).status, 200);
  assert.equal((await publish("publish", 0)).status, 409);
  assert.equal((await publish("publish", 1)).status, 200);
  const publicFile = await readFile(url);
  assert.equal(publicFile.status, 200);
  assert.ok(img.equals(Buffer.from(await publicFile.arrayBuffer())));
  data.projects[0].visible = false;
  assert.equal((await publish("publish", 2)).status, 200);
  assert.equal((await readFile(url)).status, 404);
  assert.equal(
    (await access(request({ action: "logout" }, nonce, cookie))).status,
    200,
  );
  assert.equal((await publish("publish", 3)).status, 403);
  assert.equal((await readFile(url, cookie)).status, 404);
  const newLogin = await login();
  assert.equal(
    (await newLogin.json()).state.published.projects[0].title,
    "Local example",
  );
  for (let i = 0; i < 6; i++) assert.equal((await login("bad")).status, 401);
  assert.equal((await login()).status, 429);
  console.log(
    "PASS: login, logout, cooldown, upload, draft privacy, publication, conflict, hidden project, file privacy and persistence.",
  );
}
test()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    process.chdir(root);
    fs.rmSync(testDir, { force: true, recursive: true });
  });
