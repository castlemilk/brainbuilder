import { describe, expect, it } from "vitest";
import { actOnIslandLinks, createIslandLinks, islandLinksView, type IslandLinksState } from "./island-links";

const build = (state: IslandLinksState, id: string) => actOnIslandLinks(state, { type: "build", id });

describe("Island links", () => {
  it("rejects overpayment and loops, and keeps help and mistakes across retries", () => {
    const first = createIslandLinks(1);
    expect(build(first, "missing")).toBe(first);
    expect(actOnIslandLinks(first, { type: "next" })).toBe(first);
    const expensive = build(first, "DE");
    expect(expensive.built).toEqual([]);
    expect(expensive.feedback).toContain("cheaper");
    const branch = build(build(expensive, "AD"), "BD");
    expect(build(branch, "BD")).toBe(branch);
    const loop = build(branch, "AB");
    expect(loop.built).toEqual(["AD", "BD"]);
    expect(loop.feedback).toContain("loop");
    const hint = actOnIslandLinks(loop, { type: "hint" });
    expect(hint.feedback).toContain("C–E");
    expect(actOnIslandLinks(hint, { type: "reset" })).toEqual({ ...first, mistakes: 2, hinted: true });
  });

  it.each([0, 1, 2])("reaches exactly the minimum trees, allowing tied choices, on map %i", round => {
    const initial = createIslandLinks(round);
    const { islands, bridges } = islandLinksView(initial);
    // Enumerate every possible tree independently of the game's group-merging algorithm.
    const trees: { cost: number; id: string }[] = [];
    for (let mask = 0; mask < 2 ** bridges.length; mask++) {
      const edges = bridges.filter((_, index) => mask & (1 << index));
      if (edges.length !== islands.length - 1) continue;
      const reachable = new Set([islands[0].id]);
      for (const island of reachable) {
        for (const { from, to } of edges) {
          if (from === island) reachable.add(to);
          if (to === island) reachable.add(from);
        }
      }
      if (reachable.size === islands.length) {
        trees.push({ cost: edges.reduce((sum, edge) => sum + edge.cost, 0), id: edges.map(e => e.id).sort().join() });
      }
    }
    const minimum = Math.min(...trees.map(t => t.cost));
    expect(minimum).toBe([6, 12, 13][round]);
    const wins = new Set<string>();
    function play(state: IslandLinksState) {
      if (state.outcome === "won") {
        wins.add([...state.built].sort().join());
        expect(islandLinksView(state).status).toBe(`Total cost ${minimum}`);
        expect(build(state, "AB")).toBe(state);
        const next = actOnIslandLinks(state, { type: "next" });
        expect(next).toEqual(createIslandLinks((round + 1) % 3));
        return;
      }
      const moves = bridges.map(edge => build(state, edge.id)).filter(s => s.built.length > state.built.length);
      expect(moves.length).toBeGreaterThan(0);
      moves.forEach(play);
    }
    play(initial);
    expect(wins).toEqual(new Set(trees.filter(t => t.cost === minimum).map(t => t.id)));
  });
});
