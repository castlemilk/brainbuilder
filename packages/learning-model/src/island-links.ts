type Island = { id: string; x: number; y: number };
type MapLayout = {
  islands: Island[];
  bridges: Record<string, number>;
  introduction: string;
};

// Coordinates are percentages. Each bridge key names its two endpoints.
const maps: MapLayout[] = [
  {
    islands: [
      { id: "A", x: 20, y: 24 }, { id: "B", x: 77, y: 21 },
      { id: "C", x: 24, y: 77 }, { id: "D", x: 80, y: 74 },
    ],
    bridges: { AB: 3, AC: 1, BD: 2, CD: 5 },
    introduction: "Each island starts alone. Connect all four for the lowest total cost.",
  },
  {
    islands: [
      { id: "A", x: 14, y: 25 }, { id: "B", x: 50, y: 19 }, { id: "C", x: 86, y: 26 },
      { id: "D", x: 21, y: 78 }, { id: "E", x: 77, y: 76 },
    ],
    bridges: { AB: 3, AD: 1, BC: 6, BD: 2, BE: 5, CE: 4, DE: 7 },
    introduction: "Watch for loops. If you can already travel between two islands, skip that bridge.",
  },
  {
    islands: [
      { id: "A", x: 12, y: 24 }, { id: "B", x: 50, y: 20 }, { id: "C", x: 88, y: 25 },
      { id: "D", x: 12, y: 76 }, { id: "E", x: 50, y: 80 }, { id: "F", x: 88, y: 74 },
    ],
    bridges: { AB: 4, AD: 1, BC: 1, BD: 3, BE: 2, CE: 2, CF: 7, DE: 5, EF: 6 },
    introduction: "Two bridges can share the lowest price. Either works if it joins separate groups.",
  },
];

export type IslandLinksState = {
  round: number;
  built: string[];
  mistakes: number;
  hinted: boolean;
  outcome: "idle" | "good" | "error" | "hint" | "won";
  feedback: string;
  selected?: string;
};

export type IslandLinksAction =
  | { type: "build"; id: string }
  | { type: "hint" }
  | { type: "reset" }
  | { type: "next" };

export function createIslandLinks(round = 0): IslandLinksState {
  if (!maps[round]) round = 0;
  return { round, built: [], mistakes: 0, hinted: false, outcome: "idle", feedback: maps[round].introduction };
}

function network({ round, built }: IslandLinksState) {
  const { islands, bridges } = maps[round];
  const group = new Map(islands.map(({ id }) => [id, id]));
  let cost = 0;
  for (const id of built) {
    const [a, b] = id;
    const source = group.get(a);
    for (const [island, label] of group) {
      if (label === source) group.set(island, group.get(b)!);
    }
    cost += bridges[id];
  }
  const connected = ([a, b]: string) => group.get(a) === group.get(b);
  const available = Object.keys(bridges).filter(id => !connected(id));
  const minimum = Math.min(...available.map(id => bridges[id]));
  return { cost, connected, minimum, cheapest: available.filter(id => bridges[id] === minimum) };
}

export function islandLinksView(state: IslandLinksState) {
  const { islands, bridges } = maps[state.round];
  const { cost } = network(state);
  return {
    round: state.round,
    prompt: "Tap the cheapest bridge that joins two separate groups.",
    status: `Total cost ${cost}`,
    feedback: state.feedback,
    outcome: state.outcome,
    islands,
    bridges: Object.entries(bridges).map(([id, price]) => {
      const [from, to] = id;
      const start = islands.find(i => i.id === from)!;
      const end = islands.find(i => i.id === to)!;
      const built = state.built.includes(id);
      return {
        id, from, to, cost: price, built,
        label: `${built ? "Built" : "Build"} bridge from ${from} to ${to}, cost ${price}`,
        x: (start.x + end.x) / 2,
        y: (start.y + end.y) / 2,
      };
    }),
  };
}

export function actOnIslandLinks(state: IslandLinksState, action: IslandLinksAction): IslandLinksState {
  const { round, mistakes, hinted } = state;
  if (action.type === "reset") return { ...createIslandLinks(round), mistakes, hinted };
  if (action.type === "next") {
    if (state.outcome !== "won") return state;
    if (round === maps.length - 1) return createIslandLinks();
    return { ...createIslandLinks(round + 1), mistakes, hinted };
  }
  if (state.outcome === "won") return state;
  const { islands, bridges } = maps[round];
  const { cost, connected, minimum, cheapest } = network(state);
  if (action.type === "hint") {
    const options = cheapest.map(([a, b]) => `${a}–${b}`).join(" or ");
    return { ...state, selected: undefined, hinted: true, outcome: "hint",
      feedback: `Try ${options}. At ${minimum}, that’s the lowest price that still connects separate groups.` };
  }
  const { id } = action;
  if (!Object.hasOwn(bridges, id) || state.built.includes(id)) return state;
  const [a, b] = id;
  const closesLoop = connected(id);
  if (closesLoop || bridges[id] !== minimum) {
    const feedback = closesLoop
      ? `${a} and ${b} already have a route. This bridge would add ${bridges[id]} to the cost and form a loop.`
      : `${a}–${b} costs ${bridges[id]}. A cheaper bridge still joins two groups. Check the whole map.`;
    return { ...state, selected: id, outcome: "error", mistakes: mistakes + 1, feedback };
  }
  const built = [...state.built, id];
  const left = islands.length - 1 - built.length;
  if (left === 0) {
    const takeaway = [
      "One more bridge would make a loop and raise the cost.",
      "Even a cheap bridge adds no new connection if both ends are already linked.",
      "Kruskal’s algorithm finds the cheapest loop-free network, a minimum spanning tree.",
    ][round];
    return { ...state, built, selected: id, outcome: "won",
      feedback: `All ${islands.length} islands connected for ${cost + minimum}. ${takeaway}` };
  }
  const skipped = Object.keys(bridges).find(edge => !state.built.includes(edge) && connected(edge) && bridges[edge] < minimum);
  let feedback = `${a}–${b} joins two groups for ${minimum}. Look across the whole map for the next cheapest link.`;
  if (skipped) {
    feedback = `${a}–${b} joins two groups. ${skipped[0]}–${skipped[1]} costs less, but those islands already have a route.`;
  } else if (left === 1) {
    feedback = `${a}–${b} joins two groups. One bridge can now connect the whole map.`;
  } else if (cheapest.length > 1) {
    feedback = `Both bridges cost ${minimum}. Now check if the other one would close a loop.`;
  }
  return { ...state, built, selected: id, outcome: "good", feedback };
}
