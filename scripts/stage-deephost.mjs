// Lays out dist-deephost/ the way Deephost's Node runtime wants it: server.js at the top, the built site beside it.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url), out = new URL("dist-deephost/", root);
await readFile(new URL("apps/web/dist/index.html", root)).catch(() => { throw new Error("Build the web app first: npm run build:deephost does both"); });
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(new URL("apps/web/dist/", root), new URL("site/", out), { recursive: true });
await cp(new URL("deploy/deephost/server.js", root), new URL("server.js", out));
await writeFile(new URL("package.json", out), JSON.stringify({ private: true, type: "module" }) + "\n");
console.log("Deephost output: dist-deephost");
