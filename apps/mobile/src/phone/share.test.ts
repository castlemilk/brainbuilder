import { shareSaved } from "./share";

it("starts from what's saved and says what changes", () => {
  const tell = jest.fn(), { storage } = shareSaved({ a: "1" }, 0, tell);
  expect(storage.getItem("a")).toBe("1");
  storage.setItem("a", "1");
  expect(tell).not.toHaveBeenCalled();
  storage.setItem("a", "2"); storage.setItem("b", "3"); storage.removeItem("b"); storage.removeItem("b");
  expect(tell.mock.calls).toEqual([["a", "2"], ["b", "3"], ["b", null]]);
  expect([storage.length, storage.key(0), storage.getItem("b")]).toEqual([1, "a", null]);
});

it("takes each of the phone's changes once, so an old one can't undo something newer", () => {
  const tell = jest.fn(), { storage, take } = shareSaved({ name: "Al" }, 4, tell);
  expect(take([{ at: 3, key: "name", value: "Old" }, { at: 5, key: "name", value: "Bo" }])).toBe(true);
  expect(storage.getItem("name")).toBe("Bo");
  storage.setItem("name", "Cy");
  expect(take([{ at: 5, key: "name", value: "Bo" }])).toBe(false);
  expect(storage.getItem("name")).toBe("Cy");
  expect(take([{ at: 5, key: "name", value: "Bo" }, { at: 6, key: "name", value: null }])).toBe(true);
  expect(storage.getItem("name")).toBeNull();
  expect(tell).toHaveBeenCalledTimes(1);
});
