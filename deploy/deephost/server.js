// The whole web app as one Deephost Node handler: files from ./site, and index.html for any
// address that belongs to the app. It keeps no state, takes no secrets and calls nothing else.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), "site");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".vtt": "text/vtt; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".srt": "text/plain; charset=utf-8", ".glb": "model/gltf-binary", ".wasm": "application/wasm",
};
// These folders hold files and never pages, so a miss there is a real miss.
const filesOnly = /^\/(assets|videos|images|learning|design-assets|examples)\//;

async function find(pathname) {
  const full = path.join(site, path.normalize(pathname));
  if (full !== site && !full.startsWith(site + path.sep)) return undefined;
  const info = await stat(full).catch(() => undefined);
  return info?.isFile() ? { full, info } : undefined;
}

function rangeOf(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return undefined;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end || start >= size ? "bad" : { start, end };
}

export default async function handler(request, response) {
  const say = (status, words) => { response.writeHead(status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }); response.end(request.method === "HEAD" ? undefined : words); };
  if (request.method !== "GET" && request.method !== "HEAD") { response.setHeader("allow", "GET, HEAD"); return say(405, "Method not allowed"); }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, "http://site").pathname); } catch { return say(400, "Bad address"); }
  if (pathname.includes("\0")) return say(400, "Bad address");
  if (pathname === "/healthz") return say(200, "ok");
  // The code checker lives elsewhere. Answering it with a page would look like a broken checker.
  if (pathname.startsWith("/api/")) return say(404, "Not found");
  let file = await find(pathname === "/" ? "/index.html" : pathname);
  if (!file && !filesOnly.test(pathname)) file = await find("/index.html");
  if (!file) return say(404, "Not found");
  const { full, info } = file, etag = `"${info.size.toString(36)}-${path.basename(full)}"`, extension = path.extname(full).toLowerCase(), hashed = pathname.startsWith("/assets/");
  const headers = {
    "content-type": types[extension] ?? "application/octet-stream", "accept-ranges": "bytes",
    // Built files carry their contents' hash in the name. Everything else is asked for again each time.
    "cache-control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
    ...(hashed ? { etag } : {}),
  };
  if (hashed && request.headers["if-none-match"] === etag) { response.writeHead(304, headers); return response.end(); }
  const range = rangeOf(request.headers.range, info.size);
  if (range === "bad") { response.writeHead(416, { "content-range": `bytes */${info.size}` }); return response.end(); }
  response.writeHead(range ? 206 : 200, { ...headers, "content-length": range ? range.end - range.start + 1 : info.size, ...(range ? { "content-range": `bytes ${range.start}-${range.end}/${info.size}` } : {}) });
  if (request.method === "HEAD") return response.end();
  await new Promise((done) => { createReadStream(full, range).on("error", () => { response.destroy(); done(); }).on("close", done).pipe(response); });
}
