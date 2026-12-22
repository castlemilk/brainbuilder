/**
 * A machine is a topic you can operate. Its rules are plain functions, so the web scene, the native scene and
 * the buttons that work without either all show the same thing.
 */
export type WorkshopPart = "scale" | "dial" | "switch" | "loop" | "stack" | "queue" | "drawers" | "columns" | "tree" | "network" | "table" | "gears";
export type MachineId =
  | "peach-sorter" | "self-tuner" | "only-if" | "enough" | "undo-tube" | "next-please"
  | "drawer-finder" | "half-and-half" | "twenty-questions" | "way-home" | "peg-board" | "two-heads";

export type Control<A> =
  | { kind: "button"; id: string; label: string; action: A; disabled?: boolean; main?: boolean }
  | { kind: "dial"; id: string; label: string; value: number; min: number; max: number; step: number; set: (value: number) => A }
  | { kind: "pick"; id: string; label: string; options: { label: string; action: A; chosen: boolean }[] };
export type Tone = "plain" | "good" | "bad" | "now" | "gone";
/** Everything the scene shows that matters, as words, for the panel and for screen readers. */
export type Readout = { label: string; items: { text: string; tone: Tone }[] };

export type Question<S> = {
  ask: string;
  options: readonly string[];
  /** Worked out from the machine itself, so a question can't disagree with it. */
  answer: (state: S) => number;
  right: string;
  wrong: string;
};
type BeatBase<S> = { id: string; title: string; text: string; setup?: (state: S) => S };
export type Beat<S, A> =
  /** See it run. */
  | (BeatBase<S> & { kind: "watch"; label: string; run: readonly A[]; after: string })
  /** Reach a goal with the controls. `controls` limits which ones are out. */
  | (BeatBase<S> & { kind: "play"; goal: (state: S) => boolean; done: string; hint: string; controls?: readonly string[] })
  /** Commit to an answer, then watch the machine give it. */
  | (BeatBase<S> & { kind: "predict"; question: Question<S>; run: readonly A[] })
  /** Take it apart, one level at a time. */
  | (BeatBase<S> & { kind: "open"; levels: readonly { title: string; body: string }[] })
  /** The same idea somewhere else. */
  | (BeatBase<S> & { kind: "elsewhere"; question: Question<S> });

export type Machine<S = unknown, A = unknown> = {
  id: MachineId;
  part: WorkshopPart;
  title: string;
  /** What people call it outside the workshop. */
  known: string;
  promise: string;
  /** What the apprentice can do once this is built. */
  ability: string;
  minutes: number;
  create: () => S;
  act: (state: S, action: A) => S;
  controls: (state: S) => Control<A>[];
  read: (state: S) => Readout[];
  /** One plain sentence about what just happened. */
  say: (state: S) => string;
  beats: readonly Beat<S, A>[];
  /** Two-minute check used when the machine drifts. Fresh each time. */
  retune: readonly Question<S>[];
};
/** Machines have different states. Callers pass a state back only to the machine it came from. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyMachine = Machine<any, any>;
export const define = <S, A>(machine: Machine<S, A>): AnyMachine => machine;
export const always = (index: number) => () => index;
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The order to show answers in. Numbers go up, with anything else after them; plain words are mixed, the same way each time for the same seed. */
export function optionOrder(options: readonly string[], seed: string): number[] {
  const numbers = options.map((option) => Number.parseFloat(option.replace(/,/g, "")));
  const order = options.map((_, i) => i);
  if (numbers.filter(Number.isFinite).length > options.length / 2) return order.sort((a, b) => (Number.isFinite(numbers[a]) ? numbers[a] : Infinity) - (Number.isFinite(numbers[b]) ? numbers[b] : Infinity) || a - b);
  let hash = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  for (let i = order.length - 1; i > 0; i--) {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const j = (hash >>> 16) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
