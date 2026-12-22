import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const t = JSON.parse(fs.readFileSync(path.join(root, "packages/design-system/src/tokens.json"), "utf8"));
const kebab = value => value.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
function colors(mode) {
  return Object.entries(t.color[mode]).map(([key,value]) => `  --bb-${key === "divider" ? "line" : kebab(key)}: ${value};`).join("\n");
}
const dimensions = ["space","radius","control","layout"].flatMap(group => Object.entries(t[group]).filter(([key]) => key !== "textMeasure").map(([key,value]) => `  --bb-${group}-${kebab(key)}: ${value}px;`));
const types = Object.entries(t.type).flatMap(([role,values]) => Object.entries(values).map(([key,value]) => `  --bb-type-${role}-${key}: ${value}${key === "weight" ? "" : "px"};`));
const css = `/* Generated from src/tokens.json. Run npm run design:tokens. */\n:root {\n${colors("light")}\n${[...dimensions,...types].join("\n")}\n  --bb-font-display: Fraunces, Georgia, serif;\n  --bb-font-body: Outfit, sans-serif;\n  --bb-motion-fast: ${t.motion.fast}ms;\n  --bb-motion-settle: ${t.motion.settle}ms;\n  --bb-motion-ease: ${t.motion.ease};\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n${colors("dark")}\n  }\n}\n[data-bb-theme="light"] {\n${colors("light")}\n  color-scheme: light;\n}\n[data-bb-theme="dark"] {\n${colors("dark")}\n  color-scheme: dark;\n}\n`;
const destination = path.join(root, "packages/design-system/tokens.css");
if (process.argv.includes("--check")) {
  if (!fs.existsSync(destination) || fs.readFileSync(destination,"utf8") !== css) throw new Error("Design tokens are stale. Run npm run design:tokens.");
  function luminance(hex) {
    const values = hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return values[0]*.2126+values[1]*.7152+values[2]*.0722;
  }
  for (const [mode,palette] of Object.entries(t.color)) {
    for (const [ink,paper] of [["ink","canvas"],["muted","canvas"],["muted","surface"],["action","canvas"],["onAction","action"],["danger","dangerSurface"],["success","successSurface"],["action","dangerSurface"],["action","successSurface"]]) {
      const a=luminance(palette[ink]),b=luminance(palette[paper]),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      if(ratio<4.5) throw new Error(`${mode}: ${ink}/${paper} contrast ${ratio.toFixed(2)} is below 4.5.`);
    }
    for (const paper of ["surface","canvas"]) {
      const a=luminance(palette.boundary),b=luminance(palette[paper]),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      if(ratio<3) throw new Error(`${mode}: boundary/${paper} contrast below 3.`);
    }
  }
  console.log("Design tokens match; light/dark text and control boundaries pass contrast checks.");
} else { fs.writeFileSync(destination,css); console.log("Generated design tokens."); }
