import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { coursePictures, partPictures } from "./pictures";

const files = (folder: string) => readdirSync(resolve(__dirname, "../../../../packages/design-system/assets", folder)).filter((name) => name.endsWith(".webp")).map((name) => name.replace(".webp", "")).sort();
it("has every picture the design system has", () => {
  expect(Object.keys(coursePictures).sort()).toEqual(files("course"));
  expect(Object.keys(partPictures).sort()).toEqual(files("parts"));
});
