import { peaches, rottenPeaches, type Peach } from "./choosing";
import { always, count, define } from "./types";

// ---- Machine 11: dynamic programming on a peg board.
export type BoardState = { columns: number; rows: number; filled: number; guess: number; wrong: number | null };
export type BoardAction = { type: "guess"; value: number } | { type: "place" } | { type: "fill" };
/** Ways to reach each peg going only right or down. Every value comes from the two pegs before it. */
export function pegWays(columns: number, rows: number) {
  const ways: number[] = [];
  for (let peg = 0; peg < columns * rows; peg++) {
    const column = peg % columns;
    ways.push(peg === 0 ? 1 : (column ? ways[peg - 1] : 0) + (peg >= columns ? ways[peg - columns] : 0));
  }
  return ways;
}
/** Questions asked when the same sum is worked out with nothing written down. */
export const questionsWithoutBoard = (column: number, row: number): number => (column === 0 || row === 0 ? 1 : 1 + questionsWithoutBoard(column - 1, row) + questionsWithoutBoard(column, row - 1));
const isEdge = (state: BoardState, peg: number) => peg < state.columns || peg % state.columns === 0;
const skipEdges = (state: BoardState): BoardState => { let filled = state.filled; while (filled < state.columns * state.rows && isEdge(state, filled)) filled++; return { ...state, filled }; };
const boardStart = (columns: number, rows: number) => skipEdges({ columns, rows, filled: 0, guess: 1, wrong: null });
const boardFull = (state: BoardState) => state.filled >= state.columns * state.rows;
export const pegBoard = define<BoardState, BoardAction>({
  id: "peg-board", part: "table", title: "Write it down once", known: "Dynamic programming", minutes: 6,
  promise: "Build a board where every answer comes from two you already have.",
  ability: "It can plan with what it knows",
  create: () => boardStart(3, 3),
  act(state, action) {
    if (action.type === "guess") return { ...state, guess: action.value, wrong: null };
    if (action.type === "fill") return { ...state, filled: state.columns * state.rows, wrong: null };
    if (boardFull(state)) return state;
    return state.guess === pegWays(state.columns, state.rows)[state.filled] ? { ...skipEdges({ ...state, filled: state.filled + 1 }), wrong: null } : { ...state, wrong: state.guess };
  },
  controls: (state) => [
    { kind: "dial", id: "guess", label: "Ways to reach the lit peg", value: state.guess, min: 1, max: 12, step: 1, set: (value) => ({ type: "guess", value }) },
    { kind: "button", id: "place", label: "Put it on the peg", action: { type: "place" }, disabled: boardFull(state), main: true },
    { kind: "button", id: "fill", label: "Fill the board", action: { type: "fill" }, disabled: boardFull(state) },
  ],
  read(state) {
    const ways = pegWays(state.columns, state.rows);
    return Array.from({ length: state.rows }, (_, row) => ({ label: `Row ${row + 1}`, items: Array.from({ length: state.columns }, (_, column) => { const peg = row * state.columns + column; const known = peg < state.filled || isEdge(state, peg); return { text: known ? `${ways[peg]}` : "?", tone: peg === state.filled && !known ? ("now" as const) : known ? (peg === state.columns * state.rows - 1 ? ("good" as const) : ("plain" as const)) : ("gone" as const) }; }) }));
  },
  say(state) {
    const ways = pegWays(state.columns, state.rows);
    if (boardFull(state)) return `${ways[ways.length - 1]} ways to the far corner, and you never had to list them.`;
    const left = ways[state.filled - 1], up = ways[state.filled - state.columns];
    if (state.wrong !== null) return `Not ${state.wrong}. You can only arrive from the left (${count(left, "way")}) or from above (${count(up, "way")}).`;
    return state.filled === state.columns + 1 ? "There’s only one way along the top and one way down the side, so those pegs are done." : `The next peg has ${left} on its left and ${up} above it.`;
  },
  beats: [
    { id: "fill", kind: "play", title: "How many ways across?", text: "Start top left and get to the bottom right, going only right or down. Each peg holds the number of ways to reach it.", controls: ["guess", "place"], goal: boardFull, done: "Every peg is the one above plus the one on its left. Four small sums, and you’ve counted every path.", hint: "You can only arrive from the left or from above, so add those two pegs." },
    { id: "predict", kind: "predict", title: "One column wider", text: "Same rule, four pegs across and three down. The board so far ends in 6.", setup: () => boardStart(4, 3), question: { ask: "What’s in the far corner?", options: ["8", "10", "12"], answer: () => ["8", "10", "12"].indexOf(String(pegWays(4, 3)[11])), right: "Six from the left and four from above.", wrong: "The new column goes 1, 4, 10. It’s 6 from the left and 4 from above." }, run: [{ type: "fill" }] },
    { id: "forget", kind: "predict", title: "What if you didn’t write it down?", text: "Five across and four down. This time, whenever it needs a peg’s number, it works it out again from the start.", setup: () => boardStart(5, 4), question: { ask: "The board needs 20 numbers. How many times does it ask without one?", options: ["20", "40", "69"], answer: () => ["20", "40", "69"].indexOf(String(questionsWithoutBoard(4, 3))), right: "It asks about the same pegs over and over. On a 10 by 10 board, it’s 97,239 against 100.", wrong: "It’s 69, because it keeps asking about the same pegs. On a 10 by 10 board, it’s 97,239 against 100." }, run: [{ type: "fill" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Three decisions make one of these.", levels: [
      { title: "What does one peg mean?", body: "Say it in a sentence: “the number of ways to reach this peg”. If you can’t say it, the rest won’t work. This is the hard bit, and everyone finds it hard." },
      { title: "How does it come from earlier pegs?", body: "Ask what the last step could have been. Here it was right or down, so it’s left plus above. For the cheapest way across, take the smaller one and add this peg’s cost." },
      { title: "In what order?", body: "Any order where the pegs you need are done first. Row by row works. Often you only need the last row, so you can throw the rest away as you go." },
      { title: "What people call it", body: "Dynamic programming. Richard Bellman picked that name in the 1950s partly because nobody could object to it. What it means is “write it down once”." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "You climb stairs one or two at a time. There’s 1 way to climb one stair and there are 2 ways to climb two.", question: { ask: "How many ways to climb four?", options: ["5", "4", "6"], answer: always(0), right: "Three stairs is 1 plus 2, and four is 2 plus 3.", wrong: "The last step came from one below or two below, so add those. Three stairs is 3, and four is 2 plus 3, which is 5." } },
  ],
  retune: [
    { ask: "A peg has 4 above it and 10 on its left. What goes on it?", options: ["14", "40", "10"], answer: always(0), right: "You arrive from one or the other.", wrong: "You arrive from one or the other, so add them: 14." },
    { ask: "What does writing it down save?", options: ["Working out the same thing again", "Space", "Checking the answer"], answer: always(0), right: "It costs a little space and saves a lot of time.", wrong: "It uses more space. What it saves is repeated work." },
    { ask: "What do you decide first?", options: ["What one peg means", "How big the board is", "What colour the pegs are"], answer: always(0), right: "In one plain sentence.", wrong: "Start with what one peg means, in one plain sentence." },
  ],
});

// ---- Machine 12: two units feeding a third.
export type HeadsState = { limit: number; join: "and" | "or" | "off"; results: { peach: Peach; first: boolean; second: boolean; kept: boolean; right: boolean }[] };
export type HeadsAction = { type: "limit"; value: number } | { type: "join"; join: "and" | "or" } | { type: "run" };
export const allPeaches: readonly Peach[] = [...peaches, ...rottenPeaches];
export function headsJudge({ limit, join }: Pick<HeadsState, "limit" | "join">, peach: Peach) {
  const first = peach.red + peach.soft > 12;
  const second = peach.soft < limit;
  const kept = join === "off" ? first : join === "and" ? first && second : first || second;
  return { peach, first, second, kept, right: kept === peach.good };
}
const headsRun = (state: HeadsState): HeadsState => ({ ...state, results: allPeaches.map((peach) => headsJudge(state, peach)) });
export const twoHeads = define<HeadsState, HeadsAction>({
  id: "two-heads", part: "gears", title: "Two heads are better", known: "Neural networks", minutes: 5,
  promise: "Join two machines and solve what neither could alone.",
  ability: "It can think in steps",
  create: () => ({ limit: 10, join: "off", results: [] }),
  act: (state, action) => (action.type === "limit" ? { ...state, limit: action.value, results: [] } : action.type === "join" ? { ...state, join: action.join, results: [] } : headsRun(state)),
  controls: (state) => [
    ...(state.join === "off" ? [] : [
      { kind: "dial" as const, id: "limit", label: "Too soft starts at", value: state.limit, min: 0, max: 10, step: 1, set: (value: number) => ({ type: "limit" as const, value }) },
      { kind: "pick" as const, id: "join", label: "Keep it if", options: [{ label: "both agree", action: { type: "join" as const, join: "and" as const }, chosen: state.join === "and" }, { label: "either says yes", action: { type: "join" as const, join: "or" as const }, chosen: state.join === "or" }] },
    ]),
    { kind: "button", id: "run", label: "Run all seven", action: { type: "run" }, main: true },
  ],
  read: (state) => [{ label: state.results.length ? "Peaches" : "Waiting on the belt", items: state.results.length ? state.results.map(({ peach, kept, right }) => ({ text: `${peach.red} red, ${peach.soft} soft: ${kept ? "kept" : "thrown out"}`, tone: right ? "good" : "bad" })) : allPeaches.map((peach) => ({ text: `${peach.red} red, ${peach.soft} soft`, tone: "plain" })) }],
  say(state) {
    if (!state.results.length) return state.join === "off" ? "One scale: red and soft both count once, against 12 blocks." : `Scale one: enough red and soft. Scale two: softness under ${state.limit}. Keep it if ${state.join === "and" ? "both agree" : "either says yes"}.`;
    const wrong = state.results.filter((result) => !result.right).length;
    return wrong ? `${count(wrong, "peach", "peaches")} went to the wrong crate.` : "All seven right, the rotten ones too.";
  },
  beats: [
    { id: "watch", kind: "watch", title: "Remember the rotten one?", text: "Your first machine is back, with its best settings. Two rotten peaches are on the belt: very red, and far too soft.", label: "Run all seven", run: [{ type: "run" }], after: "It loves rotten peaches. More red and more soft only ever means “more yes”, so it can’t say “not that soft”." },
    { id: "join", kind: "play", title: "Bolt on a second scale", text: "This one only asks if a peach is too soft. Set its limit, and choose how the two decide together.", setup: () => ({ limit: 10, join: "or", results: [] }), goal: (state) => state.results.length === allPeaches.length && state.results.every((result) => result.right), done: "Neither scale can do this alone. One draws the bottom line, the other draws the top, and the good peaches are in between.", hint: "The good ones are 5 and 6 soft, and the rotten ones are 9 and 10. Both scales should have to agree." },
    { id: "predict", kind: "predict", title: "If either will do", text: "Same two scales with the limit at 8, but one yes is enough.", setup: () => ({ limit: 8, join: "or", results: [] }), question: { ask: "How many of the seven get kept?", options: ["2", "4", "7"], answer: (state) => ["2", "4", "7"].indexOf(String(allPeaches.filter((peach) => headsJudge(state, peach).kept).length)), right: "The rotten ones please the first scale and everything else pleases the second.", wrong: "All seven. The rotten ones please the first scale, and everything else pleases the second." }, run: [{ type: "run" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Machines feeding machines.", levels: [
      { title: "The joiner is a scale too", body: "“Both agree” is a scale with two hoppers and enough blocks that one marble can’t win. “Either” has fewer blocks. So it’s three of the same machine." },
      { title: "Layers", body: "The first layer looks at the peach. The next only looks at what the first layer said. Each layer gets to ask about something the one before worked out." },
      { title: "How far this goes", body: "With enough scales in the middle layer, you can draw a line round almost any shape. Finding the settings is the same small nudges as before, with the blame passed back through each layer." },
      { title: "What people call it", body: "A neural network, and passing the blame back is backpropagation. The big ones have billions of dials. You’ve now built every kind of part they’re made of." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "A thermostat should switch the fan on when a room is too hot or too cold, but not in between.", question: { ask: "What’s the smallest thing that can do it?", options: ["Two scales and a joiner", "One scale with a bigger dial", "It can’t be done"], answer: always(0), right: "One watches for hot, one for cold, and the joiner says “either”.", wrong: "One scale has a single line, and this needs two. One watches for hot, one for cold, and the joiner says “either”." } },
  ],
  retune: [
    { ask: "Why can’t one scale spot “soft, but not too soft”?", options: ["It only has one line to draw", "It’s too slow", "It needs more blocks"], answer: always(0), right: "“In between” needs two lines.", wrong: "“In between” has two edges, and one scale draws one." },
    { ask: "What does the second layer look at?", options: ["What the first layer said", "The peach", "The blocks"], answer: always(0), right: "It never sees the peach.", wrong: "It only sees what the first layer worked out." },
    { ask: "Keep it only if both agree. One says yes, one says no.", options: ["Thrown out", "Kept"], answer: always(0), right: "Both means both.", wrong: "Both have to say yes, so it goes." },
  ],
});
