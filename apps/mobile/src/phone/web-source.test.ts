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

it("touches nothing outside the web app", () => {
  const text = `const A = () => import("./a"); .b { height: 100vh }`;
  expect(readWebSource(resolve(__dirname, "Bench.tsx"), text)).toBe(text);
});
