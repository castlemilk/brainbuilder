// Draws the icons and the apprentice for the phone from the web app's own components, so there's one drawing of each.
// Run it from apps/mobile after changing one: node scripts/draw-art.mjs
import { build } from "esbuild";
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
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
  await save(icon(name, true), 96, 96, `icons/${id}-lamp.webp`);
}
for (const [mood, look] of Object.entries(moods))
  for (const [casing, colour] of Object.entries(casings))
    await save(apprentice(mood, look, colour), 480, 494, `apprentice/${mood}-${casing}.webp`);
await browser.close();
fs.rmSync(made);
