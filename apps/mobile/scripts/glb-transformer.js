const { unstable_transformerPath } = require("expo/metro-config");
const expo = require(unstable_transformerPath);

// Read the original bytes before Metro decodes module sources as UTF-8.
// Expo's regular worker still handles bundling, DOM boundaries and CSS.
module.exports = {
  ...expo,
  transform(config, projectRoot, filename, data, options) {
    const type = filename.endsWith(".glb") ? "model/gltf-binary" : filename.endsWith(".woff2") ? "font/woff2" : undefined;
    if (type) {
      const url = `data:${type};base64,${data.toString("base64")}`;
      data = Buffer.from(`module.exports = "${url}";`);
    }
    return expo.transform(config, projectRoot, filename, data, options);
  },
};
