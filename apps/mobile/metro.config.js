const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The shared Blender packs live outside the npm workspaces. Resolve each GLB
// as a module so the offline DOM game gets a URL instead of a native asset ID.
config.watchFolders.push(path.resolve(__dirname, "../../game-art"));
config.resolver.assetExts = config.resolver.assetExts.filter(ext => ext !== "glb");
config.resolver.sourceExts.push("glb");
config.transformerPath = require.resolve("./scripts/glb-transformer");

module.exports = config;
