// Writes every logo file from packages/design-system/src/logo.json, so there is one drawing of the mark.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const logo = read("packages/design-system/src/logo.json");
const { bench } = read("packages/design-system/src/tokens.json");

const inks = {
  colour: { peg: bench.field, ring: bench.flow, ball: bench.go, word: bench.ink },
  reversed: { peg: bench.onField, ring: bench.flow, ball: bench.go, word: bench.onField },
  ink: { peg: bench.ink, ring: bench.ink, ball: bench.ink, word: bench.ink },
  white: { peg: "#FFFFFF", ring: "#FFFFFF", ball: "#FFFFFF", word: "#FFFFFF" },
};
const mark = (ink) => {
  const { peg, ring, ball } = logo;
  return (
    `<rect x="${peg.x}" y="${peg.y}" width="${peg.width}" height="${peg.height}" rx="${peg.radius}" fill="${ink.peg}"/>` +
    `<path d="${ring.path}" fill="${ink.ring}" fill-rule="evenodd" stroke="${ink.ring}" stroke-width="${ring.join}" stroke-linejoin="round"/>` +
    `<circle cx="${ball.cx}" cy="${ball.cy}" r="${ball.r}" fill="${ink.ball}"/>`
  );
};
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Brainbuilder">${body}</svg>\n`;
// The wordmark's baseline sits on the foot of the peg.
const wordScale = 0.86;
const wordX = 112;
const lockup = (ink) =>
  svg(
    Math.ceil(wordX + logo.wordmark.width * wordScale + 4),
    96,
    mark(ink) +
      `<path transform="translate(${wordX} ${(peg(0) - logo.wordmark.baseline * wordScale).toFixed(2)}) scale(${wordScale})" fill="${ink.word}" d="${logo.wordmark.path}"/>`,
  );
const peg = (lift) => logo.peg.y + logo.peg.height - 9 - lift;
const icon = (radius, scale = 0.8) => {
  const offset = (128 - 96 * scale) / 2;
  return svg(128, 128, `<rect width="128" height="128" rx="${radius}" fill="${bench.field}"/><g transform="translate(${offset + 0.8} ${offset}) scale(${scale})">${mark(inks.reversed)}</g>`);
};

const files = {};
for (const [name, ink] of Object.entries(inks)) {
  files[`mark-${name}.svg`] = svg(96, 96, mark(ink));
  files[`lockup-${name}.svg`] = lockup(ink);
}
files["app-icon.svg"] = icon(29);
files["app-icon-square.svg"] = icon(0);
// Below 24px the ball needs more room, so the small icon fills its tile.
files["favicon.svg"] = icon(26, 1.12);

const folder = path.join(root, "packages/design-system/assets/logo");
const copies = { "favicon.svg": "apps/web/public/favicon.svg" };
const check = process.argv.includes("--check");
fs.mkdirSync(folder, { recursive: true });
for (const [name, body] of Object.entries(files)) {
  for (const target of [path.join(folder, name), ...(copies[name] ? [path.join(root, copies[name])] : [])]) {
    if (check) {
      if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== body)
        throw new Error(`${path.relative(root, target)} is stale. Run npm run design:logo.`);
    } else fs.writeFileSync(target, body);
  }
}
console.log(check ? "Logo files match the drawing." : `Wrote ${Object.keys(files).length} logo files.`);
