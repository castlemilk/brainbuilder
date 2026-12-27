import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
const { readWebSource } = require("../../scripts/web-source") as { readWebSource(file: string, text: string): string };
const web = (name: string) => resolve(__dirname, "../../../web/src", name);

it("turns what only Vite understands into plain modules", () => {
  const read = readWebSource(web("App.tsx"), `const A = lazy(() => import("./a"));\nconst b = await\n  import('./b');\nif (import.meta.env.DEV) go(import.meta.env.VITE_API_URL);`);
  expect(read).toContain(`Promise.resolve().then(() => require("./a"))`);
  expect(read).toContain(`require("./b")`);
  expect(read).toContain("if (false) go(process.env.EXPO_PUBLIC_API_URL)");
  expect(read).not.toContain("import.meta");
});

it("leaves types that are written as imports alone", () => {
  const types = `let a: import("./a").A; type B = typeof import("./b"); type C = Set<import("./c").C> | import("./d").D;`;
  expect(readWebSource(web("App.tsx"), types)).toBe(types);
});

it("writes pictures and fonts into the file, so a lesson opens with no signal", () => {
  expect(readWebSource(web("games/art.ts"), `import coats from "./art/coats.webp";`)).toMatch(/^const coats: string = "data:image\/webp;base64,[\w+/=]+";$/);
  const all = readWebSource(web("design/course/Picture.tsx"), `const files = import.meta.glob<string>("../../../../../packages/design-system/assets/course/*.webp", { eager: true, import: "default" });`);
  expect(all).toContain(`"../../../../../packages/design-system/assets/course/coat-rail.webp": "data:image/webp;base64,`);
  expect(readWebSource(web("games/art.ts"), `const files = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });`)).toContain(`"./art/fort.webp": "data:image/webp;base64,`);
});

it("lets the phone say how big a page is and how much room its edges need", () => {
  expect(readWebSource(web("index.css"), ".a { height: 100dvh; padding-top: env(safe-area-inset-top); }")).toBe(".a { height: calc(var(--dvh, 1dvh) * 100); padding-top: var(--phone-top, 0px); }");
});

it("packs in what our own packages fetch later, and nothing else about them", () => {
  const file = resolve(__dirname, "../../../../packages/learning-model/src/here/sets/index.ts");
  expect(readWebSource(file, `const a = () => import("./trees").then((file) => file.problems), b = "100vh"; type C = typeof import("./c");`))
    .toBe(`const a = () => Promise.resolve().then(() => require("./trees")).then((file) => file.problems), b = "100vh"; type C = typeof import("./c");`);
});

it("leaves nothing to fetch later in any file the phone could show, because one is enough to stop the app being packed", () => {
  const repo = resolve(__dirname, "../../../.."), folders = ["apps/web/src", ...readdirSync(resolve(repo, "packages")).map((name) => `packages/${name}/src`)], left: string[] = [];
  let packed = 0;
  for (const folder of folders) for (const name of readdirSync(resolve(repo, folder), { recursive: true }) as string[]) {
    if (!/\.tsx?$/.test(name) || /\.(test|spec)\.tsx?$/.test(name)) continue;
    const text = readFileSync(resolve(repo, folder, name), "utf8"), read = readWebSource(resolve(repo, folder, name), text);
    if (read !== text && read.includes("Promise.resolve().then(() => require(")) packed += 1;
    if (/(?:=>|await|return|\(|,|=)\s*import\(/.test(read)) left.push(`${folder}/${name}`);
  }
  expect(left).toEqual([]);
  expect(packed).toBeGreaterThan(2);
});

it("touches nothing outside the web app and our packages", () => {
  const text = `const A = () => import("./a"); .b { height: 100vh }`;
  expect(readWebSource(resolve(__dirname, "Bench.tsx"), text)).toBe(text);
});
