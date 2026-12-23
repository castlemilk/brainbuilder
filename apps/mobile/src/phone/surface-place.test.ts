import { surfacePlace, type SurfaceMove } from "./surface-place";

const open = (url = "/feed", back = true) => {
  const told: SurfaceMove[] = [];
  return { told, ...surfacePlace({ id: "app-1", url }, back, (step) => told.push(step)) };
};

it("reads the parts of an address the way a browser does", () => {
  const { place } = open("/learn?start=1#two");
  expect([place.path, place.search, place.hash]).toEqual(["/learn", "?start=1", "#two"]);
  expect([open("/").place.path, open("/").place.search]).toEqual(["/", ""]);
});

it("moves on at once and tells the app, then takes no notice of hearing it back", () => {
  const { place, follow, told } = open();
  place.push("/courses/a", { from: "feed" });
  expect(place.path).toBe("/courses/a");
  expect(place.state).toEqual({ from: "feed" });
  expect(told).toEqual([{ do: "go", id: expect.any(String), url: "/courses/a" }]);
  expect(follow({ id: (told[0] as { id: string }).id, url: "/courses/a" }, true)).toBe(false);
});

it("doesn't jump back when the app's word about an earlier page arrives late", () => {
  const { place, follow, told } = open();
  place.push("/one"); place.push("/two");
  const [one, two] = told as { id: string; url: string }[];
  expect(follow(one, true)).toBe(false);
  expect(place.path).toBe("/two");
  expect(follow(two, true)).toBe(false);
  expect(place.path).toBe("/two");
});

it("follows the app to a tab or back, and finds what was remembered there", () => {
  const { place, follow, told } = open();
  place.replace("/feed", { at: 4 });
  expect(told).toEqual([]);
  place.push("/courses/a");
  follow({ id: (told[0] as { id: string }).id, url: "/courses/a" }, true);
  expect(follow({ id: "app-1", url: "/feed" }, true)).toBe(true);
  expect([place.path, place.state]).toEqual(["/feed", { at: 4 }]);
  expect(follow({ id: "app-9", url: "/shelf" }, false)).toBe(true);
  expect([place.path, place.state, place.canGoBack]).toEqual(["/shelf", null, false]);
});

it("passes on a new address for the same page without adding a step", () => {
  const { place, told } = open("/explore");
  place.replace("/explore?q=rain");
  expect(told).toEqual([{ do: "change", id: "app-1", url: "/explore?q=rain" }]);
  place.back();
  expect(told[1]).toEqual({ do: "back" });
});
