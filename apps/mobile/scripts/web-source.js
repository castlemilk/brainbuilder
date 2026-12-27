const fs = require("node:fs");
const path = require("node:path");

const repo = path.resolve(__dirname, "../../..");
const webSource = path.join(repo, "apps/web/src") + path.sep, packages = path.join(repo, "packages") + path.sep;
const drawn = /\.(webp|png|svg|jpg)$/;

const js = (value) => JSON.stringify(value);
const kinds = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", woff2: "font/woff2" };
/** The file itself, written into the bundle. A lesson opens with no signal, and nothing depends on where the app keeps its files. */
const inline = (file) => `data:${kinds[path.extname(file).slice(1)]};base64,${fs.readFileSync(file).toString("base64")}`;
/** The files one Vite glob names. Only a star in the last part is used in the web app, so that's all this reads. */
function globFiles(from, pattern) {
  const folder = path.resolve(path.dirname(from), path.posix.dirname(pattern));
  const match = new RegExp(`^${path.posix.basename(pattern).replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")}$`);
  return fs.readdirSync(folder).filter((name) => match.test(name)).sort()
    .map((name) => [`${path.posix.dirname(pattern)}/${name}`, path.join(folder, name)]);
}

/**
 * Everything's already on the phone, so there's nothing to fetch later. It still isn't run until it's asked for. A page
 * inside the app has to be one file, so an import that's left as it was stops the whole app from being packed.
 * A type can be written `import("…")` as well, and those are left alone.
 */
const packedIn = (text) => text.replace(/(?<!(?::|<|\||typeof)\s*)\bimport\((["'])([^"']+)\1\)/g, (_, _quote, from) => `Promise.resolve().then(() => require(${js(from)}))`);

/**
 * The phone app shows the web app's own lessons, so its bundler has to read files written for Vite. This turns the
 * few things only Vite understands into plain modules. In our own packages it only sees to what's fetched later, and it
 * touches nothing else.
 */
function readWebSource(filename, text) {
  const file = path.resolve(repo, "apps/mobile", filename);
  if (file.startsWith(packages) && /\.tsx?$/.test(file)) return packedIn(text);
  if (!file.startsWith(webSource)) return text;
  if (file.endsWith(".css")) {
    // The phone tells the page how much room its edges need, and how tall it is, because a page inside an app can't tell.
    return text.replace(/env\(safe-area-inset-(\w+)\)/g, "var(--phone-$1, 0px)").replace(/(\d*\.?\d+)d?vh\b/g, "calc(var(--dvh, 1dvh) * $1)").replace(/url\(\s*["']?(\.{1,2}\/[^"')]+\.woff2)["']?\s*\)/g, (_, font) =>
      `url("${inline(path.resolve(path.dirname(file), font))}")`);
  }
  if (!/\.tsx?$/.test(file)) return text;
  return packedIn(text)
    .replace(/import\.meta\.glob(?:<[^>]+>)?\(\s*(["'])(.+?)\1\s*,\s*\{[^}]*\}\s*\)/g, (_, _quote, pattern) =>
      `({${globFiles(file, pattern).map(([key, from]) => `${js(key)}: ${js(inline(from))}`).join(", ")}} as Record<string, string>)`)
    .replace(/import (\w+) from (["'])([^"']+)\2;?/g, (whole, name, _quote, from) =>
      drawn.test(from) ? `const ${name}: string = ${js(inline(path.resolve(path.dirname(file), from)))};` : whole)
    .replace(/import\.meta\.env\.VITE_(\w+)/g, (_, name) => `process.env.EXPO_PUBLIC_${name}`)
    .replace(/import\.meta\.env\.DEV/g, "false")
    .replace(/import\.meta\.env\.MODE/g, js("phone"));
}

module.exports = { readWebSource };
