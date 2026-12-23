import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";

let dir, server, base;
const ask = (url, headers = {}, method = "GET") => new Promise((done, fail) => { const request = http.request(base + url, { headers, method }, (answer) => { let body = ""; answer.setEncoding("utf8").on("data", (part) => { body += part; }).on("end", () => done({ status: answer.statusCode, headers: answer.headers, body })); }); request.on("error", fail).end(); });
before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "bb-deephost-"));
  await mkdir(path.join(dir, "site/assets"), { recursive: true }); await mkdir(path.join(dir, "site/videos"), { recursive: true });
  await writeFile(path.join(dir, "site/index.html"), "<p>app</p>"); await writeFile(path.join(dir, "site/assets/app-1a2b.js"), "0123456789"); await writeFile(path.join(dir, "site/videos/one.mp4"), "abcdefghij");
  await writeFile(path.join(dir, "secret.txt"), "outside"); await writeFile(path.join(dir, "package.json"), '{"type":"module"}');
  await cp(new URL("../deploy/deephost/server.js", import.meta.url), path.join(dir, "server.js"));
  const { default: handler } = await import(pathToFileURL(path.join(dir, "server.js")).href);
  server = http.createServer(handler); await new Promise((done) => server.listen(0, "127.0.0.1", done)); base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await rm(dir, { recursive: true, force: true }); });

test("serves the app at its own addresses, so a shared link opens", async () => {
  for (const url of ["/", "/practice/pair-indices", "/learn/x?y=1"]) { const answer = await ask(url); assert.equal(answer.status, 200); assert.equal(answer.body, "<p>app</p>"); assert.equal(answer.headers["cache-control"], "no-cache"); }
});
test("a missing file is a miss, never the app's page", async () => {
  for (const url of ["/assets/gone.js", "/videos/gone.mp4", "/api/code/health"]) assert.equal((await ask(url)).status, 404);
});
test("built files are kept for good and answered with 304 when unchanged", async () => {
  const first = await ask("/assets/app-1a2b.js"); assert.match(first.headers["cache-control"], /immutable/); assert.match(first.headers["content-type"], /javascript/);
  assert.equal((await ask("/assets/app-1a2b.js", { "If-None-Match": first.headers.etag })).status, 304);
});
test("videos can be scrubbed", async () => {
  const part = await ask("/videos/one.mp4", { Range: "bytes=2-4" }); assert.equal(part.status, 206); assert.equal(part.body, "cde"); assert.equal(part.headers["content-range"], "bytes 2-4/10");
  assert.equal((await ask("/videos/one.mp4", { Range: "bytes=-3" })).body, "hij"); assert.equal((await ask("/videos/one.mp4", { Range: "bytes=50-" })).status, 416);
});
test("nothing outside the site can be read, and nothing can be written", async () => {
  for (const url of ["/%2e%2e/secret.txt", "/..%2fsecret.txt", "/assets/..%2f..%2fsecret.txt"]) assert.ok(!(await ask(url)).body.includes("outside"));
  assert.equal((await ask("/%zz")).status, 400); assert.equal((await ask("/", {}, "POST")).status, 405); assert.equal((await ask("/", {}, "HEAD")).body, "");
});
