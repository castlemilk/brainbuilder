import { always, count, define } from "./types";

// ---- Machine 5: last in, first out.
export type StackState = { incoming: string[]; tube: string[]; out: string[]; target: string[]; stuck: boolean };
export type StackAction = { type: "push" } | { type: "pop" } | { type: "again" };
const letters = ["A", "B", "C"];
const matches = (state: StackState) => state.out.length === state.target.length && state.out.every((letter, i) => letter === state.target[i]);
const stackFor = (target: string[]) => (): StackState => ({ incoming: [...letters], tube: [], out: [], target, stuck: false });
const stackAct = (state: StackState, action: StackAction): StackState => {
  if (action.type === "again") return { ...state, incoming: [...letters], tube: [], out: [], stuck: false };
  if (action.type === "push") return state.incoming.length && !state.stuck ? { ...state, tube: [...state.tube, state.incoming[0]], incoming: state.incoming.slice(1) } : state;
  if (!state.tube.length || state.stuck) return state;
  const out = [...state.out, state.tube[state.tube.length - 1]];
  return { ...state, out, tube: state.tube.slice(0, -1), stuck: out[out.length - 1] !== state.target[out.length - 1] };
};
/** Every order one tube can produce, found by trying every choice. */
export function possibleOrders(incoming: readonly string[] = letters): string[] {
  const found = new Set<string>();
  const walk = (left: readonly string[], tube: readonly string[], out: string) => {
    if (!left.length && !tube.length) found.add(out);
    if (left.length) walk(left.slice(1), [...tube, left[0]], out);
    if (tube.length) walk(left, tube.slice(0, -1), out + tube[tube.length - 1]);
  };
  walk(incoming, [], "");
  return [...found].sort();
}
export const undoTube = define<StackState, StackAction>({
  id: "undo-tube", part: "stack", title: "Take back the last thing", known: "Stacks", minutes: 4,
  promise: "Build a tube that remembers what you did most recently.",
  ability: "It can undo",
  create: stackFor(["C", "B", "A"]),
  act: stackAct,
  controls: (state) => [
    { kind: "button", id: "push", label: state.incoming.length ? `Drop ${state.incoming[0]} in` : "Nothing left to drop", action: { type: "push" }, disabled: !state.incoming.length || state.stuck, main: true },
    { kind: "button", id: "pop", label: state.tube.length ? `Take ${state.tube[state.tube.length - 1]} out` : "The tube’s empty", action: { type: "pop" }, disabled: !state.tube.length || state.stuck, main: true },
    { kind: "button", id: "again", label: "Start again", action: { type: "again" }, disabled: state.incoming.length === 3 && !state.tube.length && !state.out.length },
  ],
  read: (state) => [
    { label: "Wanted", items: state.target.map((text, i) => ({ text, tone: i < state.out.length ? (state.out[i] === text ? "good" : "bad") : "plain" })) },
    { label: "Out so far", items: state.out.length ? state.out.map((text) => ({ text, tone: "now" })) : [{ text: "Nothing yet", tone: "gone" }] },
  ],
  say(state) {
    if (matches(state)) return `Out they came: ${state.out.join(", ")}.`;
    if (state.stuck) return `${state.out[state.out.length - 1]} was on top, so ${state.out[state.out.length - 1]} came out. You wanted ${state.target[state.out.length - 1]}.`;
    if (!state.tube.length) return state.incoming.length === 3 ? "Marbles go in the top, and the only way out is the top." : "The tube’s empty.";
    return `${state.tube[state.tube.length - 1]} is on top.${state.tube.length > 1 ? ` ${state.tube[0]} can’t move until everything above it has gone.` : ""}`;
  },
  beats: [
    { id: "backwards", kind: "play", title: "Turn them round", text: "A, B and C arrive in that order. Get them out as C, B, A.", goal: matches, done: "Fill it, then empty it, and everything comes back in reverse.", hint: "Drop all three in before you take any out." },
    { id: "mixed", kind: "play", title: "Now B, C, A", text: "You don’t have to fill it before you empty it.", setup: stackFor(["B", "C", "A"]), goal: matches, done: "A waited at the bottom while the others came and went. That’s how a program remembers what it was in the middle of.", hint: "A goes in and stays. B goes in and straight out." },
    { id: "predict", kind: "predict", title: "Is there an order it can’t do?", text: "Someone asks for C, A, B.", setup: stackFor(["C", "A", "B"]), question: { ask: "Can this tube do it?", options: ["Yes, with the right moves", "No, it’s impossible"], answer: () => (possibleOrders().includes("CAB") ? 0 : 1), right: "To get C first, A and B must already be inside with B on top. So B has to leave before A.", wrong: "Try it. For C to come out first, A and B are both inside, and B is sitting on A." }, run: [{ type: "push" }, { type: "push" }, { type: "push" }, { type: "pop" }, { type: "pop" }] },
    { id: "open", kind: "open", title: "Open it up", text: "There’s very little in here. That’s why it’s everywhere.", levels: [
      { title: "Only the top matters", body: "It never looks at anything but the top, so putting in and taking out are always one move, whether the tube holds three things or three million." },
      { title: "Matching pairs", body: "To check brackets like ( [ ] ), drop each opening one in. When a closing one arrives, it has to match whatever’s on top. If the tube’s empty at the end, they all match." },
      { title: "What people call it", body: "A stack. Dropping in is a push and taking out is a pop. When one function calls another, the computer pushes where it was, so it can pop its way back." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "You type a word, make it bold, then delete a comma. You press undo once.", question: { ask: "What comes back?", options: ["The comma", "The word", "The bold"], answer: always(0), right: "It was the last thing you did, so it’s on top.", wrong: "Undo takes the last thing you did off the top, and that was the comma." } },
  ],
  retune: [
    { ask: "In go X, Y, Z. You take out two. What’s left?", options: ["X", "Z", "Y"], answer: always(0), right: "Z and Y were above it.", wrong: "Z comes out first, then Y, and X is left." },
    { ask: "Which of these works like the tube?", options: ["A pile of plates", "A bus queue", "A clock"], answer: always(0), right: "You take the top plate.", wrong: "You take the plate on top, which is the last one put down." },
    { ask: "You want them back in the order they went in. Is one tube enough?", options: ["Only if each one leaves before the next arrives", "Always", "Never"], answer: always(0), right: "In, out, in, out.", wrong: "If two are inside together, the later one leaves first." },
  ],
});

// ---- Machine 6: first in, first out.
const people = ["Ana", "Bo", "Cy", "Di", "Ed", "Flo", "Gus", "Hal", "Ivy", "Jo"];
export type QueueState = { rule: "first" | "last"; passes: boolean; waits: { who: string; wait: number }[]; ran: boolean };
export type QueueAction = { type: "rule"; rule: "first" | "last" } | { type: "run" };
/** Five people are waiting, one is served each minute, and one more arrives each minute for five minutes. */
export function serve({ rule, passes }: Pick<QueueState, "rule" | "passes">) {
  const line = [0, 1, 2, 3, 4];
  const arrived = new Map(line.map((person) => [person, 0]));
  const waits: { who: string; wait: number }[] = [];
  for (let minute = 0, next = 5; line.length; minute++) {
    const person = rule === "first" ? line.shift()! : line.pop()!;
    waits.push({ who: people[person], wait: minute - arrived.get(person)! });
    if (next < people.length) {
      arrived.set(next, minute + 1);
      if (passes) line.unshift(next++);
      else line.push(next++);
    }
  }
  return waits;
}
const longest = (waits: QueueState["waits"]) => waits.reduce((worst, one) => (one.wait > worst.wait ? one : worst), waits[0]);
export const nextPlease = define<QueueState, QueueAction>({
  id: "next-please", part: "queue", title: "Fair’s fair", known: "Queues", minutes: 4,
  promise: "Build a line where nobody gets forgotten.",
  ability: "It can wait its turn",
  create: () => ({ rule: "last", passes: false, waits: [], ran: false }),
  act: (state, action) => (action.type === "rule" ? { ...state, rule: action.rule, waits: [], ran: false } : { ...state, waits: serve(state), ran: true }),
  controls: (state) => [
    { kind: "pick", id: "rule", label: "Who’s next?", options: [{ label: "Whoever came last", action: { type: "rule", rule: "last" }, chosen: state.rule === "last" }, { label: "Whoever came first", action: { type: "rule", rule: "first" }, chosen: state.rule === "first" }] },
    { kind: "button", id: "run", label: "Open the shop", action: { type: "run" }, main: true },
  ],
  read: (state) => [{ label: state.ran ? "Minutes waited, in the order served" : "Waiting outside", items: state.ran ? state.waits.map(({ who, wait }) => ({ text: `${who} ${wait}`, tone: wait > 5 ? "bad" : "good" })) : people.slice(0, 5).map((text) => ({ text, tone: "plain" })) }],
  say(state) {
    if (!state.ran) return `Five people are waiting. ${state.passes ? "Everyone who joins has a gold pass." : "One more joins each minute."}`;
    const worst = longest(state.waits);
    return `${worst.who} waited longest, ${count(worst.wait, "minute")}.${worst.who === "Ana" ? " Ana was here first." : ""}`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "A bakery with a bad idea", text: "This one serves whoever arrived most recently. Ana’s at the front, and new people keep turning up.", label: "Open the shop", run: [{ type: "run" }], after: "Ana was first through the door and last to get bread. The newest person always jumped in." },
    { id: "fix", kind: "play", title: "Make it fair", text: "Change one thing so nobody waits more than five minutes.", goal: (state) => state.ran && longest(state.waits).wait <= 5, done: "First in, first out. Nobody waits less than their share, and nobody waits for ever.", hint: "Serve whoever came first." },
    { id: "predict", kind: "predict", title: "The gold pass", text: "The rule’s still fair, but everyone who joins from now on has a pass that puts them straight at the front. Ana’s been served. Bo’s next.", setup: () => ({ rule: "first", passes: true, waits: [], ran: false }), question: { ask: "When does Bo get bread?", options: ["Next minute", "After two or three passes", "When people with passes stop coming"], answer: always(2), right: "One arrives every minute and one is served every minute, so Bo stays exactly where they are.", wrong: "Each minute serves one person and adds one in front, so Bo doesn’t move until the passes run out." }, run: [{ type: "run" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Two ends, one job each.", levels: [
      { title: "In at the back, out at the front", body: "Things join one end and leave from the other, so the order never changes. A stack uses the same end for both, and that’s the only difference between them." },
      { title: "Why the line grows", body: "If people arrive faster than they’re served, the line gets longer every minute, however fair it is. A queue decides who’s next. It can’t make the shop faster." },
      { title: "Being left behind", body: "When important things always go first, the rest can wait for ever. That’s called starvation. The usual fix is to let waiting itself make you more important." },
      { title: "What people call it", body: "A queue. Printers, phone menus and web servers use them. With passes it’s a priority queue." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "A printer gets three jobs: your essay, then a poster, then a photo.", question: { ask: "Someone cancels the poster. What prints second?", options: ["The photo", "Your essay", "Nothing"], answer: always(0), right: "The order holds, so the photo moves up.", wrong: "Your essay prints first and the poster’s gone, so the photo is second." } },
  ],
  retune: [
    { ask: "In go X, Y, Z. What comes out first?", options: ["X", "Z", "Y"], answer: always(0), right: "First in, first out.", wrong: "It’s first in, first out, so X." },
    { ask: "Two people join a minute and one is served. What happens?", options: ["The line keeps growing", "It evens out", "It empties slowly"], answer: always(0), right: "One extra person every minute.", wrong: "One more person is left waiting every minute." },
    { ask: "Urgent jobs always go first. What’s the risk?", options: ["Ordinary jobs may never get done", "Urgent jobs get slower", "There isn’t one"], answer: always(0), right: "That’s starvation.", wrong: "If urgent jobs keep arriving, ordinary ones never reach the front." },
  ],
});

// ---- Machine 7: hashing.
export const fruit = ["kiwi", "plum", "fig", "lime", "pear"] as const;
export const letterSum = (word: string) => [...word].reduce((sum, letter) => sum + letter.charCodeAt(0) - 96, 0);
export const drawerOf = (word: string, drawers: number) => (letterSum(word) % drawers) + 1;
export type DrawerState = { drawers: number; stored: string[]; looked: { word: string; looks: number; drawer: number } | null };
export type DrawerAction = { type: "drawers"; value: number } | { type: "store"; word: string } | { type: "storeAll" } | { type: "find"; word: string };
export const drawerContents = (state: Pick<DrawerState, "drawers" | "stored">) => Array.from({ length: state.drawers }, (_, i) => state.stored.filter((word) => drawerOf(word, state.drawers) === i + 1));
const fullest = (state: DrawerState) => Math.max(0, ...drawerContents(state).map((words) => words.length));
export const drawerFinder = define<DrawerState, DrawerAction>({
  id: "drawer-finder", part: "drawers", title: "Find it without looking", known: "Hash maps", minutes: 5,
  promise: "Build a cabinet where the name of a thing tells you where it is.",
  ability: "It can remember where things are",
  create: () => ({ drawers: 9, stored: [], looked: null }),
  act(state, action) {
    if (action.type === "drawers") return { ...state, drawers: action.value, looked: null };
    if (action.type === "storeAll") return { ...state, stored: [...fruit], looked: null };
    if (action.type === "store") return state.stored.includes(action.word) ? state : { ...state, stored: [...state.stored, action.word], looked: null };
    const drawer = drawerOf(action.word, state.drawers);
    const at = drawerContents(state)[drawer - 1].indexOf(action.word);
    return at < 0 ? state : { ...state, looked: { word: action.word, looks: at + 1, drawer } };
  },
  controls: (state) => [
    ...fruit.filter((word) => !state.stored.includes(word)).map((word) => ({ kind: "button" as const, id: "store", label: `Put away ${word}`, action: { type: "store" as const, word } })),
    ...state.stored.map((word) => ({ kind: "button" as const, id: "find", label: `Find ${word}`, action: { type: "find" as const, word } })),
    { kind: "dial" as const, id: "drawers", label: "Drawers", value: state.drawers, min: 2, max: 9, step: 1, set: (value: number) => ({ type: "drawers" as const, value }) },
  ],
  read: (state) => [{ label: `${state.drawers} drawers`, items: drawerContents(state).map((words, i) => ({ text: `${i + 1}: ${words.join(", ") || "empty"}`, tone: words.length > 1 ? "bad" : words.length ? "good" : "gone" })) }],
  say(state) {
    if (state.looked) return `“${state.looked.word}” is in drawer ${state.looked.drawer}. ${state.looked.looks === 1 ? "One look." : `${state.looked.looks} looks, because something else was in front of it.`}`;
    const word = state.stored[state.stored.length - 1];
    if (!word) return "Add up the letters (a is 1, b is 2) and the remainder picks the drawer.";
    const together = drawerContents(state)[drawerOf(word, state.drawers) - 1];
    if (fullest(state) > 1 && state.stored.length === fruit.length) return `The fullest drawer has ${fullest(state)} things in it.`;
    return `“${word}” adds up to ${letterSum(word)}. Divide by ${state.drawers} and the remainder is ${letterSum(word) % state.drawers}, so it goes in drawer ${drawerOf(word, state.drawers)}.${together.length > 1 ? ` ${together[0]} is already there.` : ""}`;
  },
  beats: [
    { id: "store", kind: "play", title: "Put three things away", text: "You don’t choose the drawer. The word does. Its letters are added up and the remainder is the drawer.", controls: ["store"], goal: (state) => state.stored.length >= 3, done: "The same word always lands in the same drawer. That’s what makes it findable later.", hint: "Press any three. Watch the sum." },
    { id: "find", kind: "play", title: "Now get one back", text: "It works the drawer out again and goes straight there.", setup: () => ({ drawers: 9, stored: ["kiwi", "plum", "lime"], looked: null }), controls: ["find"], goal: (state) => !!state.looked, done: "One look, and it would still be one look with a million drawers. It never searches.", hint: "Press any Find button." },
    { id: "predict", kind: "predict", title: "Two into one", text: "“fig” adds up to 22 and “pear” adds up to 40. There are nine drawers.", setup: () => ({ drawers: 9, stored: ["fig", "pear"], looked: null }), question: { ask: "How many looks to find “pear”?", options: ["1", "2", "9"], answer: (state) => drawerContents(state)[drawerOf("pear", state.drawers) - 1].indexOf("pear"), right: "22 and 40 both leave 4 over, so they share drawer 5, and fig got there first.", wrong: "22 and 40 both leave 4 when you divide by 9. They share a drawer, and fig is in front." }, run: [{ type: "find", word: "pear" }] },
    { id: "break", kind: "play", title: "Spread them out", text: "All five are in. Change the number of drawers until nothing has to share.", setup: () => ({ drawers: 3, stored: [...fruit], looked: null }), controls: ["drawers"], goal: (state) => state.stored.length === 5 && fullest(state) === 1, done: "Seven works, and eight and nine don’t. More room helps on average, but there’s luck in it too.", hint: "Try each one. There’s only one setting that works." },
    { id: "open", kind: "open", title: "Open it up", text: "A sum, a remainder and some boxes.", levels: [
      { title: "Why use the remainder?", body: "The sum could be any size, and a remainder always fits. Divide by nine and you’ll get 0 to 8, which is exactly nine drawers." },
      { title: "When things share", body: "It’s called a collision. The drawer keeps a short list and you check each one. As long as the lists stay short, it’s still nearly instant." },
      { title: "When it gets crowded", body: "Once it’s about three quarters full, most versions build a cabinet twice as big and move everything. That move is slow, but it’s rare enough not to matter." },
      { title: "What people call it", body: "A hash map, or a dictionary. The sum is a hash function, and good ones scramble far better than adding up letters. “dog” and “god” add up the same here." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "A cloakroom takes 500 coats a night. Each ticket has a number, and coats hang on the hook with that number.", question: { ask: "Someone loses their ticket. What’s the trouble?", options: ["You’d have to look through every coat", "Nothing, coats are in order", "The hooks run out"], answer: always(0), right: "Without the key you’re back to searching.", wrong: "The number was the shortcut. Without it, you’re back to searching every hook." } },
  ],
  retune: [
    { ask: "There are 5 drawers and a word adds up to 12. Which drawer?", options: ["The one for remainder 2", "The one for remainder 12", "Any empty one"], answer: always(0), right: "12 divided by 5 leaves 2.", wrong: "12 divided by 5 leaves 2, and the remainder picks the drawer." },
    { ask: "Two words share a drawer. What happens?", options: ["Finding one may take an extra look", "One gets lost", "The cabinet jams"], answer: always(0), right: "It checks both.", wrong: "The drawer keeps both, and you may have to check two." },
    { ask: "Why not put everything in one drawer?", options: ["You’d be back to searching", "It wouldn’t fit", "The sums would be wrong"], answer: always(0), right: "The spreading is what saves the looking.", wrong: "With one drawer you’d have to look through everything again." },
  ],
});
