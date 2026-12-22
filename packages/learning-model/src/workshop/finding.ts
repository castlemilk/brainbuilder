import { always, count, define } from "./types";

// ---- Machine 8: binary search. The thing hides wherever it would take you longest, so luck never helps.
export type HalfState = { size: number; from: number; to: number; looks: number[]; found: boolean; shuffled: boolean; wasted: boolean };
export type HalfAction = { type: "look"; at: number } | { type: "again" } | { type: "oneByOne" } | { type: "halve" };
const halfStart = (size = 15, shuffled = false): HalfState => ({ size, from: 0, to: size - 1, looks: [], found: false, shuffled, wasted: false });
function halfLook(state: HalfState, at: number): HalfState {
  if (state.found) return state;
  const looks = [...state.looks, at];
  if (at < state.from || at > state.to) return { ...state, looks, wasted: true };
  if (state.from === state.to) return { ...state, looks, found: true, wasted: false };
  return at - state.from > state.to - at ? { ...state, looks, to: at - 1, wasted: false } : { ...state, looks, from: at + 1, wasted: false };
}
/** Fewest looks that always find one of `n` things in order. */
export const looksFor = (n: number) => Math.ceil(Math.log2(n + 1));
export const halfAndHalf = define<HalfState, HalfAction>({
  id: "half-and-half", part: "columns", title: "Half, and half again", known: "Binary search", minutes: 4,
  promise: "Build a finder that needs four looks where others need fifteen.",
  ability: "It can find things fast",
  create: () => halfStart(),
  act(state, action) {
    if (action.type === "again") return halfStart(state.size, state.shuffled);
    if (action.type === "look") return halfLook(state, action.at);
    let next = halfStart(state.size, state.shuffled);
    for (let i = 0; i < state.size && !next.found; i++) next = halfLook(next, action.type === "oneByOne" ? i : Math.floor((next.from + next.to) / 2));
    return next;
  },
  controls: (state) => [
    ...Array.from({ length: state.size }, (_, at) => ({ kind: "button" as const, id: "look", label: `${at + 1}`, action: { type: "look" as const, at }, disabled: state.found || state.looks.includes(at) })),
    { kind: "button" as const, id: "again", label: "Hide it again", action: { type: "again" as const }, disabled: !state.looks.length },
  ],
  read: (state) => [{ label: `${count(state.looks.length, "look")}, shortest to tallest`, items: Array.from({ length: state.size }, (_, at) => ({ text: `${at + 1}`, tone: state.found && at === state.from ? "good" : state.looks[state.looks.length - 1] === at ? "now" : at < state.from || at > state.to ? "gone" : "plain" })) }],
  say(state) {
    const at = state.looks[state.looks.length - 1];
    if (at === undefined) return `${state.size} columns, shortest to tallest. The marble is under one of them.`;
    if (state.found) return `Found it under column ${at + 1}, in ${count(state.looks.length, "look")}.`;
    if (state.wasted) return "You’d already ruled that one out.";
    const left = state.to - state.from + 1;
    return `Column ${at + 1} is too ${at < state.from ? "short" : "tall"}, so it’s none of the ones ${at < state.from ? "before" : "after"} it either. ${left} left.`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "The slow way", text: "A marble is hidden under one of 15 columns. This machine starts at the left and tries each one.", label: "Look one by one", run: [{ type: "oneByOne" }], after: "It was under the last one, because this marble always hides where it’ll take you longest. No lucky guesses here." },
    { id: "find", kind: "play", title: "Find it in four", text: "Each look tells you whether the marble’s column is taller or shorter. Pick the one that rules out the most.", setup: () => halfStart(), goal: (state) => state.found && state.looks.length <= 4, done: "15, then 7, then 3, then 1. Every look threw away half of what was left.", hint: "Start in the exact middle, column 8. Then take the middle of what’s left. If you run past four, hide it again." },
    { id: "predict", kind: "predict", title: "Now a million", text: "Same trick, but with a million columns, all in order.", setup: () => halfStart(), question: { ask: "How many looks at most?", options: ["20", "1,000", "66,667", "500,000"], answer: () => ["20", "1,000", "66,667", "500,000"].indexOf(String(looksFor(1_000_000))), right: "Halve a million twenty times and there’s one left.", wrong: "Halve a million twenty times and you’re down to one. Twenty looks." }, run: [{ type: "halve" }] },
    { id: "break", kind: "predict", title: "Someone’s shuffled them", text: "The columns are out of order now. You look at the middle one and it’s too short.", setup: () => halfStart(15, true), question: { ask: "What have you ruled out?", options: ["Everything to the left", "Everything to the right", "Just that one"], answer: always(2), right: "Without the order, one column tells you nothing about its neighbours.", wrong: "The order was doing the work. Shuffled, one look rules out one column." }, run: [{ type: "look", at: 7 }] },
    { id: "open", kind: "open", title: "Open it up", text: "Two markers and a question.", levels: [
      { title: "The two markers", body: "Keep one marker at the lowest place it could be and one at the highest. Look halfway between, then move one marker past where you looked. When they meet, that’s it." },
      { title: "Why it’s so quick", body: "Twice as many columns costs one more look, not twice as many. That’s what log₂ means: how many times you can halve something before there’s one left." },
      { title: "The price", body: "Things have to be in order first, and sorting takes work. If you’ll only look once, just look. If you’ll look a thousand times, sort." },
      { title: "What people call it", body: "Binary search. The usual bug is being one out: forgetting to move the marker past the place you just looked, so it checks the same one for ever." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "Your app worked 100 changes ago and is broken today. You can test any version.", question: { ask: "Which do you test first?", options: ["The one 50 changes ago", "Yesterday’s", "The very first"], answer: always(0), right: "Working or broken, you’ve ruled out half. Seven tests will find it.", wrong: "The middle one rules out 50 changes whatever the answer is. Seven tests will find it." } },
  ],
  retune: [
    { ask: "There are 7 in order. How many looks at most?", options: ["3", "4", "7"], answer: () => ["3", "4", "7"].indexOf(String(looksFor(7))), right: "7, 3, 1.", wrong: "7, then 3, then 1. Three looks." },
    { ask: "You double the number of columns. What does it cost?", options: ["One more look", "Twice the looks", "Nothing"], answer: always(0), right: "One halving undoes the doubling.", wrong: "The first look halves it again, so it’s one extra." },
    { ask: "What does this need to work at all?", options: ["Things in order", "An even number of things", "A fast computer"], answer: always(0), right: "Order is what lets one look speak for many.", wrong: "Without order, a look tells you nothing about the rest." },
  ],
});

// ---- Machine 9: decision trees. The animal is whichever one your questions leave most open.
export const animals = [
  { name: "whale", water: true, big: true, legs: false }, { name: "hippo", water: true, big: true, legs: true },
  { name: "goldfish", water: true, big: false, legs: false }, { name: "frog", water: true, big: false, legs: true },
  { name: "python", water: false, big: true, legs: false }, { name: "horse", water: false, big: true, legs: true },
  { name: "worm", water: false, big: false, legs: false }, { name: "ant", water: false, big: false, legs: true },
] as const;
type Animal = (typeof animals)[number];
export const treeQuestions = {
  whale: { ask: "Is it the whale?", test: (animal: Animal) => animal.name === "whale" },
  water: { ask: "Is it often in water?", test: (animal: Animal) => animal.water },
  big: { ask: "Is it bigger than you?", test: (animal: Animal) => animal.big },
  legs: { ask: "Does it have legs?", test: (animal: Animal) => animal.legs },
  hippo: { ask: "Is it the hippo?", test: (animal: Animal) => animal.name === "hippo" },
} as const;
export type TreeQuestion = keyof typeof treeQuestions;
export type TreeState = { asked: { id: string; ask: string; yes: boolean }[]; left: string[] };
export type TreeAction = { type: "ask"; question: TreeQuestion } | { type: "again" } | { type: "oneByOne" } | { type: "wellAsked" };
const treeStart = (): TreeState => ({ asked: [], left: animals.map((animal) => animal.name) });
function treeAsk(state: TreeState, id: string, ask: string, test: (animal: Animal) => boolean): TreeState {
  if (state.left.length === 1) return state;
  const pool = animals.filter((animal) => state.left.includes(animal.name));
  const yes = pool.filter(test);
  const no = pool.filter((animal) => !test(animal));
  const answer = yes.length > no.length || (yes.length === no.length && state.asked.length % 2 === 0);
  return { asked: [...state.asked, { id, ask, yes: answer }], left: (answer ? yes : no).map((animal) => animal.name) };
}
const a = (name: string) => `${name === "ant" ? "an" : "a"} ${name}`;
export const twentyQuestions = define<TreeState, TreeAction>({
  id: "twenty-questions", part: "tree", title: "Ask a good question", known: "Decision trees", minutes: 4,
  promise: "Build a guesser that never wastes a question.",
  ability: "It can ask good questions",
  create: treeStart,
  act(state, action) {
    if (action.type === "again") return treeStart();
    if (action.type === "ask") return treeAsk(state, action.question, treeQuestions[action.question].ask, treeQuestions[action.question].test);
    let next = treeStart();
    if (action.type === "wellAsked") for (const id of ["water", "big", "legs"] as const) next = treeAsk(next, id, treeQuestions[id].ask, treeQuestions[id].test);
    else for (const one of animals.slice(0, -1)) next = treeAsk(next, one.name, `Is it ${a(one.name)}?`, (animal) => animal === one);
    return next;
  },
  controls: (state) => [
    ...(Object.keys(treeQuestions) as TreeQuestion[]).map((question) => ({ kind: "button" as const, id: "ask", label: treeQuestions[question].ask, action: { type: "ask" as const, question }, disabled: state.left.length === 1 || state.asked.some((one) => one.id === question) })),
    { kind: "button" as const, id: "again", label: "Think of another", action: { type: "again" as const }, disabled: !state.asked.length },
  ],
  read: (state) => [
    { label: `Could still be (${state.left.length})`, items: animals.map(({ name }) => ({ text: name, tone: state.left.length === 1 && state.left[0] === name ? "good" : state.left.includes(name) ? "plain" : "gone" })) },
    ...(state.asked.length ? [{ label: "Asked", items: state.asked.map(({ ask, yes }) => ({ text: `${ask} ${yes ? "Yes" : "No"}`, tone: "plain" as const })) }] : []),
  ],
  say(state) {
    const last = state.asked[state.asked.length - 1];
    if (!last) return "It’s thinking of one of eight animals.";
    if (state.left.length === 1) return `It’s ${a(state.left[0])}. ${count(state.asked.length, "question")}.`;
    return `${last.yes ? "Yes" : "No"}. ${state.left.length} left.`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "How not to guess", text: "It’s thinking of an animal. This guesser names them one at a time.", label: "Watch it guess", run: [{ type: "oneByOne" }], after: "Seven questions for eight animals. Each “no” only got rid of one." },
    { id: "ask", kind: "play", title: "Get it in three", text: "Same eight animals. It answers in whatever way leaves you with the most, so ask questions that can’t go badly.", setup: treeStart, goal: (state) => state.left.length === 1 && state.asked.length <= 3, done: "8, 4, 2, 1. A good question splits what’s left down the middle, so either answer helps.", hint: "“Is it the whale?” is a lovely question if the answer’s yes. Ask ones where half would say yes." },
    { id: "predict", kind: "predict", title: "Twice as many animals", text: "Now there are 16, and you’ve got good questions for all of them.", setup: treeStart, question: { ask: "How many questions do you need?", options: ["4", "6", "8"], answer: () => ["4", "6", "8"].indexOf(String(Math.log2(16))), right: "One more question takes you from 16 to 8, and you know the rest.", wrong: "One question takes 16 down to 8, and 8 takes three. Four altogether." }, run: [{ type: "wellAsked" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Follow one path from the top.", levels: [
      { title: "Forks and leaves", body: "Every fork is a question and every end is an answer. You only ever walk one path, so what counts is how deep the tree is, not how many ends it has." },
      { title: "What makes a question good", body: "It’s how evenly it splits things. “Is it the whale?” leaves seven most of the time. “Is it in water?” always leaves four." },
      { title: "Growing one from examples", body: "Give a computer lots of answered cases and it can grow the tree itself. At each fork it tries every question and keeps the one that separates the answers best." },
      { title: "What people call it", body: "A decision tree. Grow a few hundred slightly different ones, let them vote, and it’s a random forest." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "The internet’s down. It could be your laptop, the router, the cable or the whole street.", question: { ask: "What do you check first?", options: ["Whether your phone gets wifi internet", "Whether the cable to the wall is chewed", "Whether to buy a new laptop"], answer: always(0), right: "If it does, it’s the laptop. If not, it’s everything else. Either answer helps a lot.", wrong: "Pick the check where either answer helps. If your phone’s fine, it’s the laptop, and if not, it isn’t." } },
  ],
  retune: [
    { ask: "There are 8 things left. Which question is best?", options: ["One that 4 would say yes to", "One that 1 would say yes to", "One that all 8 would say yes to"], answer: always(0), right: "Either answer leaves four.", wrong: "An even split leaves four whatever the answer." },
    { ask: "How many things can 5 good questions tell apart?", options: ["32", "10", "25"], answer: () => ["32", "10", "25"].indexOf(String(2 ** 5)), right: "Each question doubles it.", wrong: "Each question doubles it: 2, 4, 8, 16, 32." },
    { ask: "Everyone would answer yes. What does the question tell you?", options: ["Nothing", "A lot", "Half"], answer: always(0), right: "You knew that already.", wrong: "If you knew the answer before asking, you haven’t learned anything." },
  ],
});

// ---- Machine 10: shortest paths.
export const places = ["Home", "Bakery", "Library", "School", "Pond", "Station"] as const;
export const roads: readonly (readonly [number, number, number])[] = [[0, 1, 2], [0, 4, 4], [1, 2, 6], [4, 5, 2], [2, 3, 3], [5, 3, 3], [1, 4, 1], [2, 5, 1]];
export type NetworkState = { path: number[]; closed: boolean; settled: Record<number, number>; best: number[] };
export type NetworkAction = { type: "go"; to: number } | { type: "again" } | { type: "greedy" } | { type: "spread" };
const school = 3;
const open = (state: Pick<NetworkState, "closed">) => roads.filter(([from, to]) => !(state.closed && from === 4 && to === 5));
const next = (state: Pick<NetworkState, "closed">, at: number) => open(state).flatMap(([from, to, minutes]) => (from === at ? [[to, minutes] as const] : to === at ? [[from, minutes] as const] : []));
export const pathMinutes = (state: Pick<NetworkState, "closed" | "path">) => state.path.slice(1).reduce((sum, place, i) => sum + (next(state, state.path[i]).find(([to]) => to === place)?.[1] ?? 0), 0);
/** Settles the next closest place. Returns null once everything is settled. */
export function spreadOnce(state: Pick<NetworkState, "closed" | "settled">) {
  let found: { place: number; minutes: number; from: number } | null = null;
  for (const [place, reached] of Object.entries(state.settled)) for (const [to, minutes] of next(state, Number(place))) if (!(to in state.settled) && (!found || reached + minutes < found.minutes)) found = { place: to, minutes: reached + minutes, from: Number(place) };
  return found;
}
export function shortest(closed: boolean) {
  const settled: Record<number, number> = { 0: 0 };
  const from: Record<number, number> = {};
  for (let step = spreadOnce({ closed, settled }); step; step = spreadOnce({ closed, settled })) { settled[step.place] = step.minutes; from[step.place] = step.from; }
  const path = [school];
  while (path[0] !== 0) path.unshift(from[path[0]]);
  return { minutes: settled[school], path };
}
const networkStart = (closed = false): NetworkState => ({ path: [0], closed, settled: { 0: 0 }, best: [] });
export const wayHome = define<NetworkState, NetworkAction>({
  id: "way-home", part: "network", title: "The shortest way there", known: "Shortest paths", minutes: 6,
  promise: "Build a map that knows the quickest way, even when a road shuts.",
  ability: "It can find its way",
  create: () => networkStart(),
  act(state, action) {
    if (action.type === "again") return networkStart(state.closed);
    if (action.type === "go") {
      const at = state.path[state.path.length - 1];
      return at !== school && next(state, at).some(([to]) => to === action.to) ? { ...state, path: [...state.path, action.to] } : state;
    }
    if (action.type === "greedy") {
      const path = [0];
      while (path[path.length - 1] !== school) path.push([...next(state, path[path.length - 1])].filter(([to]) => !path.includes(to)).sort((x, y) => x[1] - y[1])[0][0]);
      return { ...state, path };
    }
    if (school in state.settled) return state;
    const step = spreadOnce(state);
    if (!step) return state;
    return { ...state, settled: { ...state.settled, [step.place]: step.minutes }, best: step.place === school ? shortest(state.closed).path : [], path: [0] };
  },
  controls(state) {
    const at = state.path[state.path.length - 1];
    return [
      ...(at === school ? [] : next(state, at).map(([to, minutes]) => ({ kind: "button" as const, id: "go", label: `${places[to]}, ${minutes} min`, action: { type: "go" as const, to }, main: true }))),
      { kind: "button", id: "again", label: "Back home", action: { type: "again" }, disabled: state.path.length === 1 },
      { kind: "button", id: "spread", label: "Pour a bit more", action: { type: "spread" }, disabled: school in state.settled, main: true },
    ];
  },
  read: (state) => Object.keys(state.settled).length > 1
    ? [{ label: "Minutes from home", items: places.map((place, i) => ({ text: i in state.settled ? `${place} ${state.settled[i]}` : place, tone: state.best.includes(i) ? "good" : i in state.settled ? "now" : "gone" })) }]
    : [{ label: `Your route, ${count(pathMinutes(state), "minute")}`, items: state.path.map((place) => ({ text: places[place], tone: "now" })) }],
  say(state) {
    const settled = Object.entries(state.settled);
    if (state.best.length) return `The water reached school after ${state.settled[school]} minutes: ${state.best.map((place) => places[place]).join(", ")}.`;
    if (settled.length > 1) { const [place, minutes] = settled.reduce((last, one) => (one[1] >= last[1] ? one : last)); return `${places[Number(place)]} is next, ${count(minutes, "minute")} away. Nothing can beat that now.`; }
    const at = state.path[state.path.length - 1];
    if (at === school) return `You’re at school in ${count(pathMinutes(state), "minute")}.${pathMinutes(state) > shortest(state.closed).minutes ? " There’s a quicker way." : " Nothing’s quicker."}`;
    return state.path.length === 1 ? `Every road says how many minutes it takes.${state.closed ? " The road from the pond to the station is shut." : ""}` : `${places[at]}, ${count(pathMinutes(state), "minute")} so far.`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "Always take the shortest road?", text: "You need to get from home to school. This walker looks at the roads in front of it and takes whichever is shortest.", label: "Send the walker", run: [{ type: "greedy" }], after: "Nine minutes. Each step looked clever, and the whole walk still wasn’t the best one." },
    { id: "walk", kind: "play", title: "Beat nine minutes", text: "Pick your own way to school.", setup: () => networkStart(), controls: ["go", "again"], goal: (state) => state.path[state.path.length - 1] === school && pathMinutes(state) === 8, done: "Eight. You had to compare whole walks, not single roads.", hint: "Start like the walker did. Its last two roads are the ones to change." },
    { id: "pour", kind: "play", title: "Let water do it", text: "Pour water in at home and let it run down every road at once. The first time it reaches a place, that’s the quickest anyone could get there.", setup: () => networkStart(), controls: ["spread"], goal: (state) => state.best.length > 0, done: "It never guessed. It settled the nearest place, then the next nearest, until it got to school.", hint: "Keep pouring until it reaches school." },
    { id: "predict", kind: "predict", title: "A road’s shut", text: "Works between the pond and the station. Everything else is the same.", setup: () => networkStart(true), question: { ask: "How long is the quickest way now?", options: ["9 minutes", "10 minutes", "11 minutes", "There’s no way"], answer: () => ["9", "10", "11"].indexOf(String(shortest(true).minutes)), right: "Home, bakery, library, school: 2, 6 and 3.", wrong: "The only way left goes by the library. Home, bakery, library, school is 2, 6 and 3, which makes 11." }, run: [{ type: "spread" }, { type: "spread" }, { type: "spread" }, { type: "spread" }, { type: "spread" }] },
    { id: "open", kind: "open", title: "Open it up", text: "A list of places, and the best time so far for each.", levels: [
      { title: "Why the first arrival wins", body: "Say the water has reached everything within five minutes. The next nearest place can’t have a quicker way that you’ve missed, because that way would have to pass through somewhere even nearer." },
      { title: "What it keeps track of", body: "For each place, the best time so far and where you’d come from. Settle the nearest one, see if it gives its neighbours a quicker way, and repeat. Walk the “came from” notes backwards and there’s your route." },
      { title: "When it breaks", body: "If a road could take less than no time, the water would arrive before it left. Costs below zero need a different method." },
      { title: "What people call it", body: "Dijkstra’s algorithm, from 1956. Edsger Dijkstra said he worked it out in about twenty minutes at a café. Maps on your phone use faster descendants of it." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "You can fly to Lisbon direct for $900, or by way of Madrid for $400 and then $150.", question: { ask: "Each place is a city and each road is a price. What does the machine say?", options: ["Go by Madrid, $550", "Go direct, fewer stops", "It can’t do money"], answer: always(0), right: "The numbers can be minutes, dollars or anything that adds up.", wrong: "It only adds up the numbers on the roads, and 400 and 150 is less than 900." } },
  ],
  retune: [
    { ask: "Taking the shortest road at each corner always gives the shortest trip.", options: ["Not always", "Always"], answer: always(0), right: "A short first road can lead somewhere slow.", wrong: "A short first road can lead somewhere slow. You have to compare whole trips." },
    { ask: "A to B is 3, B to C is 2, A to C is 6. What’s the quickest from A to C?", options: ["5", "6", "3"], answer: always(0), right: "Going by B wins.", wrong: "3 and 2 is 5, which beats going direct." },
    { ask: "Which place gets settled next?", options: ["The nearest one not yet settled", "The one with the most roads", "The one closest to the goal"], answer: always(0), right: "Nothing can beat it any more.", wrong: "It’s always the nearest one, because nothing can beat that time any more." },
  ],
});
