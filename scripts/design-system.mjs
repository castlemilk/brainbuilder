import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const t = JSON.parse(fs.readFileSync(path.join(root, "packages/design-system/src/tokens.json"), "utf8"));
const kebab = (value) => value.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const indent = (lines) => lines.map((line) => `  ${line}`).join("\n");

const colors = (mode) =>
  indent(Object.entries(t.color[mode]).map(([key, value]) => `--bb-${key === "divider" ? "line" : kebab(key)}: ${value};`));
// The bench and the casings are physical objects. They keep their colour in both appearances.
const fixedColors = ["bench", "casing"].flatMap((group) =>
  Object.entries(t[group]).map(([key, value]) => `--bb-${group}-${kebab(key)}: ${value};`),
);
const dimensions = ["space", "radius", "depth", "control", "layout"].flatMap((group) =>
  Object.entries(t[group])
    .filter(([key]) => key !== "textMeasure")
    .map(([key, value]) => `--bb-${group}-${kebab(key)}: ${value}px;`),
);
const types = Object.entries(t.type).flatMap(([role, values]) =>
  Object.entries(values).map(([key, value]) => `--bb-type-${role}-${key}: ${value}${key === "weight" ? "" : "px"};`),
);
const motion = Object.entries(t.motion).map(([key, value]) => `--bb-motion-${key}: ${typeof value === "number" ? `${value}ms` : value};`);
const fonts = [
  `--bb-font-display: ${t.font.display}, "Arial Black", system-ui, sans-serif;`,
  `--bb-font-body: ${t.font.body}, system-ui, sans-serif;`,
];

const css = `/* Generated from src/tokens.json. Run npm run design:tokens. */
:root {
${colors("light")}
${indent([...fixedColors, ...dimensions, ...types, ...fonts, ...motion])}
}
@media (prefers-color-scheme: dark) {
  :root {
${colors("dark")}
  }
}
[data-bb-theme="light"] {
${colors("light")}
  color-scheme: light;
}
[data-bb-theme="dark"] {
${colors("dark")}
  color-scheme: dark;
}
`;
const destination = path.join(root, "packages/design-system/tokens.css");

function luminance(hex) {
  const values = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function requireContrast(label, a, b, minimum) {
  const ratio = contrast(a, b);
  if (ratio < minimum) throw new Error(`${label} contrast ${ratio.toFixed(2)} is below ${minimum}.`);
}

function checkContrast() {
  const text = [
    ["ink", "canvas"], ["ink", "surface"], ["ink", "selection"], ["muted", "canvas"], ["muted", "surface"],
    ["action", "canvas"], ["action", "surface"], ["action", "selection"], ["onAction", "action"],
    ["danger", "dangerSurface"], ["danger", "surface"], ["success", "successSurface"], ["success", "surface"],
    ["warning", "warningSurface"], ["action", "dangerSurface"], ["action", "successSurface"],
  ];
  for (const [mode, palette] of Object.entries(t.color)) {
    for (const [ink, paper] of text) requireContrast(`${mode}: ${ink}/${paper}`, palette[ink], palette[paper], 4.5);
    for (const paper of ["surface", "canvas"]) requireContrast(`${mode}: boundary/${paper}`, palette.boundary, palette[paper], 3);
  }
  const b = t.bench;
  requireContrast("bench: onField/field", b.onField, b.field, 4.5);
  requireContrast("bench: onField/fieldDeep", b.onField, b.fieldDeep, 4.5);
  requireContrast("bench: onGo/go", b.onGo, b.go, 4.5);
  requireContrast("bench: onFlow/flow", b.onFlow, b.flow, 4.5);
  requireContrast("bench: flow/field", b.flow, b.field, 3);
  for (const [name, value] of Object.entries(t.casing)) {
    requireContrast(`casing ${name}: label`, name === "night" ? b.onField : b.ink, value, 4.5);
  }
}

if (process.argv.includes("--check")) {
  if (!fs.existsSync(destination) || fs.readFileSync(destination, "utf8") !== css)
    throw new Error("Design tokens are stale. Run npm run design:tokens.");
  checkContrast();
  console.log("Design tokens match; text, controls, bench and casing colours pass contrast checks.");
} else {
  fs.writeFileSync(destination, css);
  console.log("Generated design tokens.");
}
