// Draws the phone's icons, its apprentice, its app icon and its opening screen from the web app's own components and the
// logo, so there's one drawing of each.
// Run it from apps/mobile after changing one: node scripts/draw-art.mjs
import { build } from "esbuild";
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";

const mobile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), web = path.join(mobile, "../web/src");
const icons = { bench: "Hammer", feed: "GalleryVertical", shelf: "Boxes", explore: "Telescope", you: "UserRound", settings: "Settings", next: "ArrowRight", tick: "Check", close: "X", again: "RotateCcw" };
const moods = { resting: [0, 0], curious: [-0.6, 0.2] };

const made = path.join(mobile, ".expo/draw-art.mjs");
fs.mkdirSync(path.dirname(made), { recursive: true });
await build({
  stdin: { resolveDir: web, loader: "tsx", contents: `
    import { renderToStaticMarkup } from "react-dom/server";
    import * as glyphs from "./design/icons/glyphs";
    import { Apprentice } from "./design/workshop/Apprentice";
    import { foundation } from "@brainbuilder/design-system";
    export const icon = (name: string, lit: boolean) => renderToStaticMarkup((glyphs as any)[name]({ size: 24, stroke: lit ? "none" : "#000", color: lit ? "transparent" : "#000", fill: lit ? "#000" : "none" }));
    export const casings = foundation.casing;
    export const apprentice = (mood: any, look: any, casing: string) => renderToStaticMarkup(<Apprentice mood={mood} look={look} casing={casing} decorative />);
  ` },
  bundle: true, format: "esm", platform: "node", jsx: "automatic", outfile: made, loader: { ".css": "empty" }, external: ["react", "react-dom", "react/jsx-runtime"],
});
const { icon, casings, apprentice } = await import(pathToFileURL(made).href);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
const page = await browser.newPage();
async function save(svg, width, height, file) {
  const url = await page.evaluate(async ({ svg, width, height }) => {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d").drawImage(image, 0, 0, width, height);
    return canvas.toDataURL("image/webp", 0.92);
  }, { svg: svg.includes("xmlns=") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'), width, height });
  fs.writeFileSync(path.join(mobile, "assets", file), Buffer.from(url.split(",")[1], "base64"));
}
for (const [id, name] of Object.entries(icons)) {
  // Two flat layers, so the phone can colour the line and the lamp apart.
  await save(icon(name, false), 96, 96, `icons/${id}.webp`);
  if (!["tick", "close"].includes(id)) await save(icon(name, true), 96, 96, `icons/${id}-lamp.webp`);
}
for (const [mood, look] of Object.entries(moods))
  for (const [casing, colour] of Object.entries(casings))
    await save(apprentice(mood, look, colour), 480, 494, `apprentice/${mood}-${casing}.webp`);

/** A plain PNG. The App Store turns away an app icon that could be see-through, so that one's written without an alpha channel. */
function png(pixels, size, alpha) {
  const each = alpha ? 4 : 3, rows = Buffer.alloc(size * (size * each + 1));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let c = 0; c < each; c++) rows[y * (size * each + 1) + 1 + x * each + c] = pixels[(y * size + x) * 4 + c];
  const chunk = (name, body) => { const length = Buffer.alloc(4), sum = Buffer.alloc(4), named = Buffer.concat([Buffer.from(name), body]); length.writeUInt32BE(body.length); sum.writeUInt32BE(crc32(named)); return Buffer.concat([length, named, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head.set([8, alpha ? 6 : 2], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
const logo = (name) => fs.readFileSync(path.join(mobile, "../../packages/design-system/assets/logo", name), "utf8");
/** `share` is how much of the square the drawing fills. */
async function drawLogo(name, size, share, alpha, ...files) {
  const pixels = await page.evaluate(async ({ svg, size, share }) => {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size }), pen = canvas.getContext("2d"), wide = Math.round(size * share), edge = Math.round((size - wide) / 2);
    pen.drawImage(image, edge, edge, wide, wide);
    return [...pen.getImageData(0, 0, size, size).data];
  }, { svg: logo(name).replace("<svg", `<svg width="${size}" height="${size}"`), size, share });
  for (const file of files) { fs.mkdirSync(path.dirname(path.join(mobile, file)), { recursive: true }); fs.writeFileSync(path.join(mobile, file), png(pixels, size, alpha)); }
}
const catalogue = "ios/Brainbuilder/Images.xcassets", opening = `${catalogue}/SplashScreen.imageset`;
await drawLogo("app-icon-square.svg", 1024, 1, false, "assets/icon.png", `${catalogue}/AppIcon.appiconset/App-Icon-1024x1024@1x.png`);
// Android cuts its icon to whatever shape the phone likes, so only the middle's safe.
await drawLogo("mark-reversed.svg", 1024, 0.46, true, "assets/adaptive-icon.png");
await drawLogo("mark-reversed.svg", 720, 1, true, "assets/splash.png");
for (const scale of [1, 2, 3]) await drawLogo("mark-reversed.svg", 120 * scale, 1, true, `${opening}/SplashScreen@${scale}x.png`);
fs.writeFileSync(path.join(mobile, opening, "Contents.json"), `${JSON.stringify({ images: [1, 2, 3].map((scale) => ({ idiom: "universal", filename: `SplashScreen@${scale}x.png`, scale: `${scale}x` })), info: { version: 1, author: "expo" } }, null, 2)}\n`);
await browser.close();
fs.rmSync(made);
