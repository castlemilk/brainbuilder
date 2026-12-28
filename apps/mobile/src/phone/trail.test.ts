import { appRoutes } from "./routes.fixture";
import { at, move, start, tabFor, takesTheScreen } from "./trail";

it("goes on, back and between tabs", () => {
  let trail = start();
  trail = move(trail, { do: "go", url: "/courses/a" });
  trail = move(trail, { do: "go", url: "/courses/a/lessons/b", id: "page-1" });
  expect(at(trail)).toEqual({ id: "page-1", url: "/courses/a/lessons/b" });
  trail = move(trail, { do: "change", id: "page-1", url: "/courses/a/lessons/b?part=2" });
  expect(at(trail).url).toBe("/courses/a/lessons/b?part=2");
  trail = move(trail, { do: "back" });
  expect(at(trail).url).toBe("/courses/a");
  trail = move(trail, { do: "tab", url: "/shelf" });
  expect(trail.map((one) => one.url)).toEqual(["/", "/shelf"]);
  trail = move(move(trail, { do: "back" }), { do: "back" });
  expect(trail.map((one) => one.url)).toEqual(["/"]);
});

it("closes a run of lessons at the page the first was opened from", () => {
  let trail = move(start(), { do: "tab", url: "/feed" });
  for (const lesson of ["a", "b", "c"]) trail = move(trail, { do: "go", url: `/courses/x/lessons/${lesson}` });
  expect(at(move(trail, { do: "close" })).url).toBe("/feed");
  expect(at(move(move(start(), { do: "go", url: "/courses/x" }), { do: "close" })).url).toBe("/");
});

it("closes a question in a test, or the problem in an interview, at the page it was opened from", () => {
  const course = move(start("/explore"), { do: "go", url: "/courses/coding-interviews" }), from = (...urls: string[]) => urls.reduce((trail, url) => move(trail, { do: "go", url }), course);
  for (const [page, inside] of [["test", "test/best-days"], ["mock", "round/best-days"], ["friend", "friend/best-days"]].map((pair) => pair.map((one) => `/interviews/${one}`))) {
    const back = move(from(page, inside), { do: "close" });
    expect(at(back).url).toBe(page);
    expect(at(move(back, { do: "close" })).url).toBe("/courses/coding-interviews");
  }
  expect(at(move(from("/interviews/friend", "/interviews/friend/best-days", "/workspace"), { do: "close" })).url).toBe("/interviews/friend/best-days");
  expect(at(move(from("/interviews/recap", "/courses/coding-interviews/lessons/seen-it-before"), { do: "close" })).url).toBe("/interviews/recap");
  expect(at(move(from("/interviews/about-you", "/courses/coding-interviews/lessons/tell-it-as-a-story"), { do: "close" })).url).toBe("/interviews/about-you");
});

it("goes back to somewhere it's been rather than piling up copies", () => {
  let trail = start("/settings");
  trail = move(trail, { do: "go", url: "/help" });
  trail = move(trail, { do: "go", url: "/settings" });
  expect(trail.map((one) => one.url)).toEqual(["/", "/settings"]);
  expect(move(trail, { do: "go", url: "/" }).map((one) => one.url)).toEqual(["/"]);
});

it("stays put for the page it's already on", () => {
  const trail = move(start(), { do: "tab", url: "/feed" });
  expect(move(trail, { do: "tab", url: "/feed" })).toBe(trail);
  expect(move(trail, { do: "go", url: "/feed" })).toBe(trail);
});

it("lights the right tab, and gives lessons, machines and games the whole screen", () => {
  for (const [url, tab, whole] of appRoutes) expect([url, tabFor(url), takesTheScreen(url)]).toEqual([url, tab, whole]);
});
