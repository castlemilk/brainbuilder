import { afterEach, expect, it, vi } from "vitest";
import { askSite, copyText, putOutside, siteFile, type Outside } from "./outside";

const here: Outside = { site: "", fetch: (...ask) => fetch(...ask), save: () => {} };
afterEach(() => { putOutside(here); vi.unstubAllGlobals(); });

it("leaves a file's address alone in a browser, and points an app at the site", () => {
  expect(siteFile("/videos/a.mp4")).toBe("/videos/a.mp4");
  putOutside({ ...here, site: "https://site.example" });
  expect(siteFile("/videos/a.mp4")).toBe("https://site.example/videos/a.mp4");
  expect(siteFile("data:image/webp;base64,AA")).toBe("data:image/webp;base64,AA");
  expect(siteFile(undefined)).toBeUndefined();
});

it("asks through whatever the app hands over", async () => {
  const ask = vi.fn(async () => new Response("[]"));
  putOutside({ ...here, fetch: ask });
  await askSite("https://site.example/api", { method: "POST" });
  expect(ask).toHaveBeenCalledWith("https://site.example/api", { method: "POST" });
});

it("copies the older way where the newer one's missing, and says so when neither works", async () => {
  vi.stubGlobal("navigator", {});
  const old = vi.fn(() => true);
  document.execCommand = old;
  await copyText("words");
  expect(old).toHaveBeenCalledWith("copy");
  expect(document.querySelector("textarea")).toBeNull();
  old.mockReturnValue(false);
  await expect(copyText("words")).rejects.toThrow();
});
