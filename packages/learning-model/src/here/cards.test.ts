import { expect, it, vi } from "vitest";
import { cardOf, hereProblems, loadProblem } from ".";
import { files } from "./sets";

/** The cards are made from the problems. After changing a problem, run `npx vitest run src/here/cards.test.ts -u`. */
it("the cards say the same as the problems", async () => {
  const cards = (await Promise.all(Object.entries(files).map(async ([set, load]) => (await load()).map((one) => cardOf(set, one))))).flat();
  await expect(`[\n${cards.map((card) => JSON.stringify(card)).join(",\n")}\n]\n`).toMatchFileSnapshot("./cards.json");
});
it("a problem starts as its card, and the same one is filled in when it's asked for", async () => {
  const one = hereProblems.find(({ id }) => id === "damp-spreads")!, other = hereProblems.find(({ id }) => id === "tree-rows")!;
  expect([one.title, one.here?.approach, one.prompt, one.tests]).toEqual(["Damp in the wall", "graph", "", []]);
  const first = loadProblem(one.id); expect(first).toBeInstanceOf(Promise); expect(loadProblem(one.id)).toBe(first); await first;
  expect(one.prompt).toContain("Each day"); expect(one.here!.cases.length).toBeGreaterThan(5); expect(loadProblem(one.id)).toBeUndefined();
  expect(other.prompt).toBe(""); expect(loadProblem("count-islands")).toBeUndefined();
});
it("asks again after it couldn't be fetched", async () => {
  vi.resetModules(); let tries = 0;
  vi.doMock("./sets", () => ({ files: { branching: () => (tries++ ? files.branching() : Promise.reject(new Error("offline"))) } }));
  const again = await import("."); await expect(again.loadProblem("damp-spreads")).rejects.toThrow("offline"); await again.loadProblem("damp-spreads");
  expect(again.hereProblems.find(({ id }) => id === "damp-spreads")!.prompt).not.toBe(""); vi.doUnmock("./sets");
});
