import { always, count, define, type Control } from "./types";

/** Redness and softness from 0 to 10, and whether a person would eat it. */
export type Peach = { red: number; soft: number; good: boolean };
export const peaches: readonly Peach[] = [
  { red: 8, soft: 2, good: false }, { red: 2, soft: 3, good: false }, { red: 7, soft: 6, good: true },
  { red: 3, soft: 6, good: false }, { red: 9, soft: 5, good: true },
];
export const rottenPeaches: readonly Peach[] = [{ red: 8, soft: 10, good: false }, { red: 9, soft: 9, good: false }];
const name = (peach: Peach) => `${peach.red} red, ${peach.soft} soft`;
const round = (value: number) => Math.round(value * 100) / 100;

type Verdict = { peach: Peach; kept: boolean; right: boolean };
const judged = (results: readonly Verdict[]) => ({
  label: "Peaches so far",
  items: results.map(({ peach, kept, right }) => ({ text: `${name(peach)}: ${kept ? "kept" : "thrown out"}`, tone: right ? ("good" as const) : ("bad" as const) })),
});

// ---- Machine 1: a weighted sum against a threshold.
export type SorterState = { red: number; soft: number; blocks: number; results: Verdict[]; last: Verdict | null; runs: number };
export type SorterAction = { type: "set"; dial: "red" | "soft" | "blocks"; value: number } | { type: "run"; peach?: Peach } | { type: "runAll" };
export const sorterTotal = (state: Pick<SorterState, "red" | "soft">, peach: Peach) => round(state.red * peach.red + state.soft * peach.soft);
const sorterJudge = (state: SorterState, peach: Peach): Verdict => {
  const kept = sorterTotal(state, peach) > state.blocks;
  return { peach, kept, right: kept === peach.good };
};
const allRight = (state: { results: Verdict[] }, total = peaches.length) => state.results.length === total && state.results.every((result) => result.right);
const newPeach: Peach = { red: 10, soft: 1, good: false };

export const peachSorter = define<SorterState, SorterAction>({
  id: "peach-sorter", part: "scale", title: "Teach it to choose", known: "A neuron", minutes: 6,
  promise: "Build a scale that knows a ripe peach from a hard one.",
  ability: "It can choose",
  create: () => ({ red: 1, soft: 0, blocks: 5, results: [], last: null, runs: 0 }),
  act(state, action) {
    if (action.type === "set") return { ...state, [action.dial]: action.value, results: [], last: null };
    if (action.type === "runAll") {
      const results = peaches.map((peach) => sorterJudge(state, peach));
      return { ...state, results, last: results[results.length - 1], runs: state.runs + 1 };
    }
    const peach = action.peach ?? peaches[state.results.length % peaches.length];
    const last = sorterJudge(state, peach);
    return { ...state, last, results: [...(state.results.length >= peaches.length ? [] : state.results), last], runs: state.runs + 1 };
  },
  controls: (state) => [
    { kind: "dial", id: "red", label: "Redness counts", value: state.red, min: 0, max: 2, step: 0.5, set: (value) => ({ type: "set", dial: "red", value }) },
    { kind: "dial", id: "soft", label: "Softness counts", value: state.soft, min: 0, max: 2, step: 0.5, set: (value) => ({ type: "set", dial: "soft", value }) },
    { kind: "dial", id: "blocks", label: "Blocks to beat", value: state.blocks, min: 0, max: 20, step: 1, set: (value) => ({ type: "set", dial: "blocks", value }) },
    { kind: "button", id: "all", label: "Run all five", action: { type: "runAll" }, main: true },
  ],
  read: (state) => (state.results.length ? [judged(state.results)] : [{ label: "Waiting on the belt", items: peaches.map((peach) => ({ text: name(peach), tone: "plain" as const })) }]),
  say(state) {
    if (!state.last) return "Set the dials, then run some peaches.";
    if (state.results.length > 1) {
      const wrong = state.results.filter((result) => !result.right).length;
      return wrong ? `${count(wrong, "peach", "peaches")} went to the wrong crate.` : "Every peach went to the right crate.";
    }
    const { peach, kept } = state.last;
    return `${sorterTotal(state, peach)} marbles against ${state.blocks} blocks. ${kept ? "The marbles win, so it’s kept." : "The marbles don’t win, so it’s thrown out."}`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "It’s choosing by colour", text: "This scale drops one red marble for each bit of redness. If the marbles outweigh the blocks, the lamp lights and the peach is kept.", label: "Run five peaches", run: [{ type: "runAll" }], after: "It kept a peach as hard as a cricket ball, because red was all it could see." },
    { id: "tune", kind: "play", title: "Make it notice softness too", text: "Turn the yellow dial up, then add blocks until only the good ones win.", goal: (state) => allRight(state), done: "All five right. You just set the two things that matter most: what counts, and how much is enough.", hint: "Let red and soft both count once. Good peaches then score 13 and 14, and the best bad one scores 10." },
    { id: "predict", kind: "predict", title: "Here comes a trick one", text: "It’s as red as they come, 10 out of 10, and hard as a stone, 1 out of 10. Both dials are at 1 and there are 12 blocks.", setup: (state) => ({ ...state, red: 1, soft: 1, blocks: 12, results: [], last: null }), question: { ask: "What will your machine do?", options: ["Keep it", "Throw it out"], answer: (state) => (sorterTotal(state, newPeach) > state.blocks ? 0 : 1), right: "Ten and one make 11, and 11 can’t lift 12 blocks. Being very red isn’t enough on its own any more.", wrong: "Ten red and one soft make 11 marbles, and there are 12 blocks. It goes out." }, run: [{ type: "run", peach: newPeach }] },
    { id: "break", kind: "play", title: "Now break it", text: "Turn one thing until it starts making mistakes. Which peach fools it first?", setup: (state) => ({ ...state, results: [], last: null }), goal: (state) => state.results.length === peaches.length && state.results.some((result) => !result.right), done: "Every setting is an opinion about peaches. Change the opinion and you change who gets kept.", hint: "Take softness back to 0, or pile on blocks, then run all five." },
    { id: "open", kind: "open", title: "Open it up", text: "Same machine, inside view. Go as far down as you like.", levels: [
      { title: "What a dial really does", body: "It multiplies. At 2, every bit of redness drops two marbles. At 0, redness drops none and might as well not exist." },
      { title: "The whole thing as a sum", body: "Redness × its dial + softness × its dial. If that’s more than the blocks, the lamp lights. That’s everything the machine does." },
      { title: "What people call it", body: "A neuron. The dials are weights, the blocks are a threshold, and the marbles are inputs. The ones in software have thousands of hoppers and work exactly like this." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "An email filter counts suspicious words and unknown senders. If the total is high enough, the email goes to junk.", question: { ask: "Good emails keep landing in junk. Which part would you change?", options: ["Add blocks, so it takes more to count as junk", "Take blocks away", "Make every dial bigger"], answer: always(0), right: "More blocks means it needs more evidence before it acts.", wrong: "Those make it easier to reach the total, so even more good email would go. Adding blocks makes it need more evidence." } },
  ],
  retune: [
    { ask: "Red counts 1, soft counts 1, 12 blocks. A peach is 7 red and 6 soft. What happens?", options: ["It’s kept", "It’s thrown out"], answer: always(0), right: "13 beats 12.", wrong: "7 and 6 make 13, and 13 beats 12." },
    { ask: "You turn a dial down to 0. What changes?", options: ["The machine can’t see that thing any more", "The machine throws everything out", "Nothing"], answer: always(0), right: "Zero times anything is zero.", wrong: "Zero times anything is zero, so that thing stops counting at all." },
    { ask: "It keeps too many. What’s the simplest fix?", options: ["More blocks", "Fewer blocks", "Bigger dials"], answer: always(0), right: "More blocks sets a higher bar.", wrong: "You want a higher bar, and the blocks are the bar." },
  ],
});

// ---- Machine 2: the same scale, correcting itself after each mistake.
export type TunerState = { red: number; soft: number; blocks: number; results: Verdict[]; last: Verdict | null; mistakes: number; laps: number; waiting: boolean; rotten: boolean; missed: boolean };
export type TunerAction = { type: "next" } | { type: "nudge"; way: "up" | "down" } | { type: "lap" } | { type: "finish" } | { type: "rotten" };
const step = 0.05;
const tunerSet = (state: Pick<TunerState, "rotten">) => (state.rotten ? [...peaches, rottenPeaches[0]] : peaches);
const nudge = (state: TunerState, peach: Peach, way: 1 | -1): TunerState => ({ ...state, red: round(state.red + way * step * peach.red), soft: round(state.soft + way * step * peach.soft), blocks: state.blocks - way, mistakes: state.mistakes + 1 });
const tunerJudge = (state: TunerState, peach: Peach): Verdict => {
  const kept = sorterTotal(state, peach) > state.blocks;
  return { peach, kept, right: kept === peach.good };
};
function tunerLap(state: TunerState): TunerState {
  let next: TunerState = { ...state, results: [], waiting: false, missed: false };
  const results: Verdict[] = [];
  for (const peach of tunerSet(state)) {
    const verdict = tunerJudge(next, peach);
    results.push(verdict);
    if (!verdict.right) next = nudge(next, peach, peach.good ? 1 : -1);
  }
  return { ...next, results, last: results[results.length - 1], laps: state.laps + 1 };
}
const tunerDone = (state: TunerState) => state.results.length === tunerSet(state).length && state.results.every((result) => result.right);

export const selfTuner = define<TunerState, TunerAction>({
  id: "self-tuner", part: "dial", title: "Let it teach itself", known: "Learning from examples", minutes: 5,
  promise: "Build a machine that turns its own dials every time it’s wrong.",
  ability: "It can learn",
  create: () => ({ red: -1, soft: 0.5, blocks: 5, results: [], last: null, mistakes: 0, laps: 0, waiting: false, rotten: false, missed: false }),
  act(state, action) {
    const set = tunerSet(state);
    if (action.type === "rotten") return { ...state, rotten: true, results: [], last: null, waiting: false, laps: 0, mistakes: 0 };
    if (action.type === "lap") return tunerLap(state);
    if (action.type === "finish") {
      let next = state;
      for (let i = 0; i < 20 && !(i && tunerDone(next)); i++) next = tunerLap(next);
      return next;
    }
    if (action.type === "nudge") {
      if (!state.waiting || !state.last) return state;
      const should = state.last.peach.good ? "up" : "down";
      if (action.way !== should) return { ...state, missed: true };
      return { ...nudge(state, state.last.peach, should === "up" ? 1 : -1), waiting: false, missed: false };
    }
    if (state.waiting) return state;
    const results = state.results.length >= set.length ? [] : state.results;
    const last = tunerJudge(state, set[results.length]);
    return { ...state, results: [...results, last], last, waiting: !last.right, missed: false, laps: state.laps + (results.length + 1 === set.length ? 1 : 0) };
  },
  controls: (state): Control<TunerAction>[] => state.waiting
    ? [{ kind: "button", id: "up", label: "Turn them up", action: { type: "nudge", way: "up" }, main: true }, { kind: "button", id: "down", label: "Turn them down", action: { type: "nudge", way: "down" }, main: true }]
    : [{ kind: "button", id: "next", label: "Next peach", action: { type: "next" }, main: true }, { kind: "button", id: "lap", label: "One whole lap", action: { type: "lap" }, main: true }, { kind: "button", id: "finish", label: "Keep going until it’s right", action: { type: "finish" }, main: true }],
  read: (state) => [
    { label: "Dials", items: [{ text: `Red ${state.red}`, tone: "now" }, { text: `Soft ${state.soft}`, tone: "now" }, { text: `${state.blocks} blocks`, tone: "plain" }] },
    ...(state.results.length ? [judged(state.results)] : []),
  ],
  say(state) {
    if (!state.last) return "Its dials are set badly on purpose. Send it a peach.";
    if (state.missed) return state.last.peach.good ? "That would make a good one even harder to keep. It needed more marbles." : "That would make it even keener on a bad one. It had too many marbles.";
    if (state.waiting) return state.last.kept ? `It kept a bad one (${name(state.last.peach)}). Should the dials go up or down?` : `It threw out a good one (${name(state.last.peach)}). Should the dials go up or down?`;
    if (tunerDone(state)) return `A whole lap with no mistakes, after ${count(state.mistakes, "correction")}. Nobody told it the answer.`;
    if (state.laps && state.results.length === tunerSet(state).length) return `${count(state.results.filter((result) => !result.right).length, "mistake")} this lap. The dials moved a little after each one.`;
    return state.last.right ? "Right, so the dials stay where they are." : "A small turn, and on to the next one.";
  },
  beats: [
    { id: "correct", kind: "play", title: "You’re the teacher", text: "Send peaches through. When it gets one wrong, tell it which way to turn.", controls: ["next", "up", "down"], goal: (state) => state.mistakes >= 3, done: "Three corrections, one rule. If it threw out a good one, turn up. If it kept a bad one, turn down.", hint: "Good peach thrown out means too few marbles. Bad peach kept means too many." },
    { id: "alone", kind: "play", title: "It can do that without you", text: "The rule never needed you to know the right settings, only whether each answer was wrong. So let it run.", controls: ["lap", "finish"], goal: tunerDone, done: "It found settings that work, and they aren’t the ones you’d have picked. There’s more than one right answer.", hint: "Press “Keep going until it’s right”." },
    { id: "predict", kind: "predict", title: "One bad apple", text: "Add a rotten peach: very red, very soft, and nobody wants it.", setup: () => ({ red: 0.2, soft: 0.65, blocks: 5, results: [], last: null, mistakes: 0, laps: 0, waiting: false, rotten: true, missed: false }), question: { ask: "Give it twenty laps. Will it learn all six?", options: ["Yes, it just needs longer", "No, it never settles"], answer: (state) => { let next = state; for (let i = 0; i < 20; i++) next = tunerLap(next); return tunerDone(next) ? 0 : 1; }, right: "It turns up for the good soft ones and down for the rotten one, for ever.", wrong: "Watch the mistakes. Every turn that fixes the rotten one breaks a good one." }, run: [{ type: "finish" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Learning is a small machine bolted to the first one.", levels: [
      { title: "How far each dial turns", body: "Each dial moves by a twentieth of what was in its hopper. A very red peach moves the red dial a lot and a pale one barely touches it. The blame goes where the marbles came from." },
      { title: "The same thing as a rule", body: "New weight = old weight + step × input × error. The error is +1 when it should have said yes, −1 when it should have said no, and 0 when it was right." },
      { title: "Why the rotten peach wins", body: "One scale can only draw one straight line between keep and throw out. Good peaches sit in the middle, with bad ones on both sides, and no single line goes round them. The last machine in the workshop fixes that." },
      { title: "What people call it", body: "The perceptron learning rule, from 1958. Today’s systems turn millions of dials at once, and still do it by asking which way each one should have gone." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "A music app guesses what you’d like. You skip a song it was sure about.", question: { ask: "What should it do with that skip?", options: ["Turn down whatever made it pick that song", "Start again from nothing", "Ignore it, one skip means nothing"], answer: always(0), right: "A small turn, only on the dials that spoke up for that song.", wrong: "One mistake deserves one small turn, on the dials that caused it." } },
  ],
  retune: [
    { ask: "It throws out a good one. Which way do the dials go?", options: ["Up", "Down", "They stay put"], answer: always(0), right: "It needed more marbles.", wrong: "It needed more marbles, so the dials go up." },
    { ask: "It gets one right. What moves?", options: ["Nothing", "Every dial, a little", "Only the blocks"], answer: always(0), right: "It only learns from being wrong.", wrong: "This rule only learns from being wrong." },
    { ask: "The peach was very red and hardly soft. Which dial turns furthest?", options: ["Red", "Soft", "Both the same"], answer: always(0), right: "Red had more to do with the mistake.", wrong: "Most of the marbles were red, so red gets most of the blame." },
  ],
});

// ---- Machine 3: conditions.
export type SwitchState = { notA: boolean; op: "and" | "or"; notB: boolean; ran: boolean };
export type SwitchAction = { type: "a"; not: boolean } | { type: "op"; op: "and" | "or" } | { type: "b"; not: boolean } | { type: "run" };
export const switchCases = [{ rain: true, umbrella: true }, { rain: true, umbrella: false }, { rain: false, umbrella: true }, { rain: false, umbrella: false }] as const;
export type SwitchCase = (typeof switchCases)[number];
export function switchTest(state: SwitchState, { rain, umbrella }: SwitchCase) {
  const a = rain !== state.notA;
  const b = umbrella !== state.notB;
  return state.op === "and" ? a && b : a || b;
}
const caseName = ({ rain, umbrella }: SwitchCase) => `${rain ? "Raining" : "Dry"}, ${umbrella ? "umbrella" : "no umbrella"}`;
const wantsBus = ({ rain, umbrella }: SwitchCase) => rain && !umbrella;
const busRule = (state: SwitchState) => `Bus if it’s ${state.notA ? "dry" : "raining"} ${state.op} there’s ${state.notB ? "no" : "an"} umbrella`;
export const onlyIf = define<SwitchState, SwitchAction>({
  id: "only-if", part: "switch", title: "Only if it’s raining", known: "Conditions", minutes: 4,
  promise: "Build a switch that sends you the right way in any weather.",
  ability: "It can follow a rule",
  create: () => ({ notA: false, op: "or", notB: false, ran: false }),
  act(state, action) {
    if (action.type === "a") return { ...state, notA: action.not, ran: false };
    if (action.type === "b") return { ...state, notB: action.not, ran: false };
    if (action.type === "op") return { ...state, op: action.op, ran: false };
    return { ...state, ran: true };
  },
  controls: (state) => [
    { kind: "pick", id: "a", label: "Weather", options: [{ label: "It’s raining", action: { type: "a", not: false }, chosen: !state.notA }, { label: "It’s dry", action: { type: "a", not: true }, chosen: state.notA }] },
    { kind: "pick", id: "op", label: "Joined by", options: [{ label: "and", action: { type: "op", op: "and" }, chosen: state.op === "and" }, { label: "or", action: { type: "op", op: "or" }, chosen: state.op === "or" }] },
    { kind: "pick", id: "b", label: "Umbrella", options: [{ label: "I have one", action: { type: "b", not: false }, chosen: !state.notB }, { label: "I don’t", action: { type: "b", not: true }, chosen: state.notB }] },
    { kind: "button", id: "run", label: "Try all four days", action: { type: "run" }, main: true },
  ],
  read: (state) => [{ label: busRule(state), items: switchCases.map((day) => { const bus = switchTest(state, day); return state.ran ? { text: `${caseName(day)}: ${bus ? "bus" : "walk"}`, tone: bus === wantsBus(day) ? "good" : "bad" } : { text: caseName(day), tone: "plain" }; }) }],
  say(state) {
    if (!state.ran) return `${busRule(state)}. Otherwise, walk.`;
    const wrong = switchCases.filter((day) => switchTest(state, day) !== wantsBus(day)).length;
    return wrong ? `${count(wrong, "day")} of four went the wrong way.` : "All four days go the right way.";
  },
  beats: [
    { id: "watch", kind: "watch", title: "You only want the bus when you’d get soaked", text: "Someone set this switch to “raining or umbrella”. Send the four possible days through and see who ends up on the bus.", label: "Try all four days", run: [{ type: "run" }], after: "It put you on the bus on a dry day because you owned an umbrella. “Or” is generous." },
    { id: "fix", kind: "play", title: "Fix the rule", text: "You want the bus on one day only: raining, with no umbrella.", goal: (state) => state.ran && switchCases.every((day) => switchTest(state, day) === wantsBus(day)), done: "“And” is strict. Both halves have to be true, so only one day in four gets through.", hint: "Both things must be true at once, and one of them is not having something." },
    { id: "predict", kind: "predict", title: "One word", text: "Leave everything as it is and swap “and” for “or”.", setup: () => ({ notA: false, op: "or", notB: true, ran: false }), question: { ask: "On how many of the four days do you take the bus?", options: ["1", "2", "3", "4"], answer: (state) => switchCases.filter((day) => switchTest(state, day)).length - 1, right: "Only a dry day with an umbrella fails both halves.", wrong: "“Or” lets a day through if either half is true, so only a dry day with an umbrella gets left out." }, run: [{ type: "run" }] },
    { id: "open", kind: "open", title: "Open it up", text: "Two small gates and a lever.", levels: [
      { title: "And, or, not", body: "“And” needs both. “Or” needs at least one, and is happy with both. “Not” turns an answer round. Every yes or no rule can be built from those three." },
      { title: "Turning a rule inside out", body: "“Not (raining and no umbrella)” is the same as “dry or umbrella”. When you turn a rule round, each half flips and “and” becomes “or”. That’s De Morgan’s law, and it untangles a lot of confusing sentences." },
      { title: "As code", body: "if (raining && !umbrella) takeBus(); else walk(); The && is “and”, || is “or”, and ! is “not”." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "A gym door should open for members, but never after 10 at night.", question: { ask: "Which rule does that?", options: ["Member and before 10", "Member or before 10", "Not a member and after 10"], answer: always(0), right: "Both have to hold before the door opens.", wrong: "With “or”, anyone could walk in before 10. Both have to hold." } },
  ],
  retune: [
    { ask: "“Raining and no umbrella.” It’s raining and you have an umbrella. True?", options: ["No", "Yes"], answer: always(0), right: "One half fails, so the whole thing fails.", wrong: "“And” needs both halves, and the second one fails." },
    { ask: "Which joining word lets more days through?", options: ["Or", "And", "They’re the same"], answer: always(0), right: "“Or” needs only one half.", wrong: "“Or” needs only one half to be true, so it lets more through." },
    { ask: "What’s the opposite of “tired and hungry”?", options: ["Not tired or not hungry", "Not tired and not hungry", "Tired or hungry"], answer: always(0), right: "One of the two missing is enough to break it.", wrong: "“Tired and hungry” breaks as soon as either one is missing, so the opposite uses “or”." },
  ],
});

// ---- Machine 4: repetition and when to stop.
export type LoopState = { add: number; laps: number; cup: number; total: number; done: number; mode: "add" | "double"; open: boolean; ran: boolean };
export type LoopAction = { type: "add"; value: number } | { type: "laps"; value: number } | { type: "run" } | { type: "step" };
export const loopSpill = 24;
function loopRun(state: LoopState): LoopState {
  let total = state.mode === "double" ? 1 : 0;
  let done = 0;
  while (state.open ? total < loopSpill : state.mode === "double" ? total < 100 : done < state.laps) {
    total = state.mode === "double" ? total * 2 : total + state.add;
    done += 1;
  }
  return { ...state, total, done, ran: true };
}
export const enough = define<LoopState, LoopAction>({
  id: "enough", part: "loop", title: "Know when to stop", known: "Loops", minutes: 4,
  promise: "Build a belt that goes round exactly as often as it should.",
  ability: "It can keep at something",
  create: () => ({ add: 3, laps: 2, cup: 12, total: 0, done: 0, mode: "add", open: false, ran: false }),
  act(state, action) {
    if (action.type === "add") return { ...state, add: action.value, total: 0, done: 0, ran: false };
    if (action.type === "laps") return { ...state, laps: action.value, total: 0, done: 0, ran: false };
    if (action.type === "step") return { ...state, total: state.mode === "double" ? (state.done ? state.total * 2 : 2) : state.total + state.add, done: state.done + 1, ran: false };
    return loopRun(state);
  },
  controls: (state) => [
    { kind: "dial", id: "add", label: "Marbles each lap", value: state.add, min: 1, max: 6, step: 1, set: (value) => ({ type: "add", value }) },
    { kind: "dial", id: "laps", label: "Stop after", value: state.laps, min: 1, max: 9, step: 1, set: (value) => ({ type: "laps", value }) },
    { kind: "button", id: "run", label: "Start the belt", action: { type: "run" }, main: true },
  ],
  read: (state) => [{ label: state.mode === "double" ? "Doubling from 1, to pass 100" : `The cup holds ${state.cup}`, items: [{ text: count(state.done, "lap"), tone: "plain" }, { text: count(state.total, "marble"), tone: state.ran ? (state.mode === "add" && state.total === state.cup ? "good" : state.mode === "double" ? "now" : "bad") : "plain" }] }],
  say(state) {
    if (!state.ran) return state.mode === "double" ? "It starts with one marble." : `Each lap adds ${state.add}, and it stops after ${count(state.laps, "lap")}.`;
    if (state.open) return `Nothing told it to stop. ${state.total} marbles in, and they’re all over the floor.`;
    if (state.mode === "double") return `${state.done} laps to get from 1 to ${state.total}.`;
    if (state.total === state.cup) return `${state.done} laps of ${state.add} make ${state.total}. The cup’s exactly full.`;
    return state.total < state.cup ? `${state.total} marbles. The cup has room for ${state.cup - state.total} more.` : `${state.total} marbles. ${state.total - state.cup} went over the side.`;
  },
  beats: [
    { id: "watch", kind: "watch", title: "Round and round", text: "Each trip round the belt drops three marbles in the cup. A counter says when to stop.", label: "Start the belt", run: [{ type: "run" }], after: "Two laps, six marbles, half a cup. The belt did as it was told. It was told the wrong thing." },
    { id: "fill", kind: "play", title: "Fill it to the brim", text: "The cup holds 12. Not 11, and not 13.", goal: (state) => state.ran && state.total === 12, done: "The work each lap, times the number of laps. Most mistakes with loops are one lap out.", hint: "Three marbles a lap goes into 12 four times. There are other ways too." },
    { id: "bigger", kind: "play", title: "Now a cup of 20", text: "Try it without three. How many different ways can you hit 20 exactly?", setup: (state) => ({ ...state, cup: 20, total: 0, done: 0, ran: false }), goal: (state) => state.ran && state.total === 20, done: "Four fives and five fours both work. Same total, different belts.", hint: "Find two numbers that multiply to 20, with the marbles at 6 or fewer." },
    { id: "predict", kind: "predict", title: "Take the counter off", text: "Same belt, but nothing tells it when it’s finished.", setup: (state) => ({ ...state, add: 3, open: true, total: 0, done: 0, ran: false }), question: { ask: "What happens?", options: ["It stops when the cup’s full", "It never stops on its own", "It won’t start"], answer: always(1), right: "The belt can’t see the cup. Only the stop rule can.", wrong: "The belt can’t see the cup. Without a stop rule it just keeps going." }, run: [{ type: "run" }] },
    { id: "double", kind: "predict", title: "Doubling", text: "The counter’s back, with a different job. Start with one marble, double it each lap, and stop once there are more than 100.", setup: (state) => ({ ...state, mode: "double", open: false, total: 1, done: 0, ran: false }), question: { ask: "How many laps?", options: ["7", "20", "50", "99"], answer: (state) => ["7", "20", "50", "99"].indexOf(String(loopRun(state).done)), right: "2, 4, 8, 16, 32, 64, 128. Doubling gets big very fast.", wrong: "2, 4, 8, 16, 32, 64, 128. It takes seven, because each lap is as big as everything before it." }, run: [{ type: "run" }] },
    { id: "open", kind: "open", title: "Open it up", text: "A belt, a job and a question.", levels: [
      { title: "The question at the end of each lap", body: "Every loop ends each trip by asking “again?”. Either it counts (“have I done four?”) or it checks something (“is it full yet?”)." },
      { title: "Count or check?", body: "Count when you know the number before you start, like four table legs. Check when you’ll only know once you’re there, like stirring until it’s smooth." },
      { title: "As code", body: "for (let lap = 0; lap < 4; lap++) cup += 3; counts laps. while (total < 100) total *= 2; keeps checking." },
    ] },
    { id: "elsewhere", kind: "elsewhere", title: "Same machine, new job", text: "You’re writing instructions for scrubbing a very dirty pan.", question: { ask: "Which stop rule fits?", options: ["Scrub until it’s clean", "Scrub 40 times", "Scrub"], answer: always(0), right: "You can’t know the number before you start, so check instead.", wrong: "You don’t know how many scrubs it needs, so the rule has to check the pan." } },
  ],
  retune: [
    { ask: "Each lap adds 4. How many laps make exactly 20?", options: ["5", "4", "16"], answer: always(0), right: "Five fours are 20.", wrong: "Five fours are 20." },
    { ask: "A loop never ends. What’s most likely wrong?", options: ["Its stop rule is never true", "It’s going too slowly", "It started too early"], answer: always(0), right: "Look at the question it asks after each lap.", wrong: "A loop stops only when its stop rule comes true." },
    { ask: "Start at 1 and double four times. Where are you?", options: ["16", "8", "5"], answer: always(0), right: "2, 4, 8, 16.", wrong: "2, 4, 8, 16." },
  ],
});

