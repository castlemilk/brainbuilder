import { createKeep, fileFor, keyFor, putInPlace, type Files } from "./keep";

function disk(start: Record<string, string> = {}) {
  const held = new Map(Object.entries(start)), writes: string[] = [], broken = new Set<string>();
  const files: Files = {
    list: async () => [...held.keys()],
    read: async (name) => { if (broken.has(name)) throw new Error("no"); return held.get(name)!; },
    write: async (name, text) => { await null; if (broken.has(name)) throw new Error("full"); held.set(name, text); writes.push(name); },
    remove: async (name) => { held.delete(name); },
  };
  return { held, writes, broken, files };
}

it("names a file for every key and finds its way back", () => {
  for (const key of ["brainbuilder.workshop.v1", "brainbuilder.intuition.v1:two-heads:3"]) expect(keyFor(fileFor(key))).toBe(key);
  expect(fileFor("a:b")).not.toContain(":");
  expect(keyFor("somebody-elses.json")).toBeUndefined();
});

it("reads what's there, and prefers a finished write to one that was cut off", async () => {
  const { files } = disk({ "brainbuilder.a.json": "1", "brainbuilder.a.json.pending": "half", "brainbuilder.b.json.pending": "2", "other.json": "x" });
  const keep = createKeep(files);
  await keep.open();
  expect(keep.all()).toEqual({ "brainbuilder.a": "1", "brainbuilder.b": "2" });
});

it("writes the latest value of each key, one at a time, and removes what's gone", async () => {
  const { files, held, writes } = disk(), keep = createKeep(files);
  keep.set("brainbuilder.a", "1"); keep.set("brainbuilder.b", "1"); keep.set("brainbuilder.b", "2");
  expect(keep.get("brainbuilder.b")).toBe("2");
  await keep.settled();
  expect(writes).toEqual(["brainbuilder.a.json", "brainbuilder.b.json"]);
  expect(held.get("brainbuilder.b.json")).toBe("2");
  keep.remove("brainbuilder.a");
  await keep.settled();
  expect(held.has("brainbuilder.a.json")).toBe(false);
});

it("never writes over something it couldn't read", async () => {
  const { files, broken, held } = disk({ "brainbuilder.a.json": "precious" });
  broken.add("brainbuilder.a.json");
  const keep = createKeep(files);
  await keep.open();
  expect(() => keep.get("brainbuilder.a")).toThrow();
  expect(() => keep.set("brainbuilder.a", "new")).toThrow();
  await keep.settled();
  expect(held.get("brainbuilder.a.json")).toBe("precious");
  expect(keep.trouble).toBe(true);
});

it("tries again after a write that failed", async () => {
  const { files, broken, held } = disk(), keep = createKeep(files);
  broken.add("brainbuilder.a.json");
  keep.set("brainbuilder.a", "1");
  await keep.settled();
  expect(keep.trouble).toBe(true);
  expect(keep.get("brainbuilder.a")).toBe("1");
  broken.clear();
  await keep.save();
  expect(held.get("brainbuilder.a.json")).toBe("1");
  expect(keep.trouble).toBe(false);
});

it("stands in for the browser's storage and events where there aren't any", () => {
  const keep = createKeep(disk().files), scope: Record<string, any> = {}, heard = jest.fn();
  putInPlace(keep, scope);
  scope.localStorage.setItem("brainbuilder.a", "1");
  expect(scope.localStorage.getItem("brainbuilder.a")).toBe("1");
  expect(scope.localStorage.getItem("missing")).toBeNull();
  expect([scope.localStorage.length, scope.localStorage.key(0)]).toEqual([1, "brainbuilder.a"]);
  scope.addEventListener("changed", heard);
  scope.dispatchEvent(new scope.Event("changed"));
  scope.removeEventListener("changed", heard);
  scope.dispatchEvent(new scope.Event("changed"));
  expect(heard).toHaveBeenCalledTimes(1);
});
