const path = require("node:path");
const fs = require("node:fs");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The shared Blender packs live outside the npm workspaces. Resolve each GLB
// as a module so the offline DOM game gets a URL instead of a native asset ID.
config.watchFolders.push(path.resolve(__dirname, "../../game-art"));
config.resolver.assetExts = config.resolver.assetExts.filter(ext => ext !== "glb");
config.resolver.sourceExts.push("glb");
config.transformerPath = require.resolve("./scripts/glb-transformer");
// What the web app's files turn into depends on this script and on the pictures it writes into them, so a change to
// either can't be served from the cache.
const pictures = ["../../packages/design-system/assets", "../web/src"].flatMap((folder) =>
  fs.readdirSync(path.resolve(__dirname, folder), { recursive: true })
    .filter((name) => /\.(webp|png|jpg|svg|woff2)$/.test(name)).sort()
    .map((name) => { const { size, mtimeMs } = fs.statSync(path.resolve(__dirname, folder, name)); return `${name}:${size}:${mtimeMs}`; }));
config.cacheVersion = require("node:crypto").createHash("sha1")
  .update([config.cacheVersion ?? "", fs.readFileSync(require.resolve("./scripts/web-source"), "utf8"), ...pictures].join("\n")).digest("hex");

module.exports = config;
