const { unstable_transformerPath } = require("expo/metro-config");
const { readWebSource } = require("./web-source");
const expo = require(unstable_transformerPath);

// Read the original bytes before Metro decodes module sources as UTF-8.
// Expo's regular worker still handles bundling, DOM boundaries and CSS.
module.exports = {
  ...expo,
  transform(config, projectRoot, filename, data, options) {
    if (filename.endsWith(".glb")) {
      const url = `data:model/gltf-binary;base64,${data.toString("base64")}`;
      data = Buffer.from(`module.exports = "${url}";`);
    } else if (/\.(tsx?|css)$/.test(filename)) {
      const text = data.toString("utf8"), read = readWebSource(filename, text);
      if (read !== text) data = Buffer.from(read);
    }
    return expo.transform(config, projectRoot, filename, data, options);
  },
};
