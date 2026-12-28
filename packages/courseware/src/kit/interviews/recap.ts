import type { Words } from "../types";
import type { PatternId } from "./patterns";

/** One approach in three lines, for the night before. */
export type Recap = { /** What a question says when it wants this. */ hear: Words; /** What it usually costs, and in room. */ cost: Words; /** The slip people make with it. */ careful: Words };
export const recaps: Readonly<Record<PatternId, Recap>> = {
  hash: { hear: "“Have I seen it before?” “How many of each?” “Which ones belong together?”", cost: "O(n) time and O(n) room.", careful: "Ask before you add, or something finds itself." },
  pointers: { hear: "“In order”, and you want a pair. Or “without a second list”.", cost: "O(n) time and O(1) room. Add O(n log n) if you have to sort first.", careful: "Only move one if you can say what that rules out." },
  window: { hear: "“In a row”, with “the longest that’s allowed” or “the shortest that’s enough”.", cost: "O(n) time. Everything comes in once and goes out once.", careful: "Numbers below 0 break it if you’re after a total." },
  totals: { hear: "“A stretch that adds up to exactly…” Or “the total between”, asked again and again.", cost: "O(n) to get ready, then O(1) for each question.", careful: "Start with a total of 0, from before the list begins." },
  stack: { hear: "“The next one that’s bigger.” Brackets, undo, or anything where the newest comes first.", cost: "O(n) time and O(n) room.", careful: "Look before you take one off, because the pile might be empty. Then see what’s left on it at the end." },
  search: { hear: "“In order”, and you want one place. Or “the smallest that’s enough”.", cost: "O(log n). If checking each guess takes a walk, it’s O(n log w), where w is how far apart the answers could be.", careful: "Say why everything past the line works too. Without that, halving isn’t safe." },
  intervals: { hear: "A start and an end. “Overlap”, “clash”, “how many at once?”", cost: "O(n log n), for the sort.", careful: "Ask whether touching counts. It decides between `<` and `<=`." },
  links: { hear: "You’re given the first box of a chain, and nothing else.", cost: "O(n) time and O(1) room.", careful: "Remember the next one before you change a link." },
  trees: { hear: "A tree. “How deep?” and “does every one…?” ask each side. “Nearest” and “each level” go row by row.", cost: "O(n) time. O(h) room, where h is how tall it is.", careful: "Say what your function hands back before you write it." },
  heap: { hear: "“The top few.” “The nearest few.” “The next one”, again and again.", cost: "O(n log k) time and O(k) room, where k is how many you keep.", careful: "For the biggest few, the smallest of them goes on top." },
  graph: { hear: "“The fewest steps.” “What’s joined to what?” “This before that.”", cost: "O(V + E): every place once, and every link once.", careful: "Mark a place when it goes into the queue, and not when it comes out." },
  tryall: { hear: "“Every way” or “all of them”, with small numbers.", cost: "O(n × 2ⁿ) if each one’s in or out. O(n × n!) if it’s every order.", careful: "Undo each choice before you try the next." },
  build: { hear: "“How many ways?” “The most”, “the fewest” or “can it be done?”, when one choice changes what’s left.", cost: "How many boxes there are, times the work to fill one.", careful: "Say in one sentence what a box holds before you write any code." },
  greedy: { hear: "“The most you can fit in.” “Can you get to the end?” There’s an obvious best thing to do next.", cost: "O(n), or O(n log n) if you sort first.", careful: "Spend a minute trying to break it. Then say why it’s safe." },
};
/** What to do with any question, whatever it turns out to be. */
export const everyTime: readonly Words[] = [
  "Say it back in your own words, and ask about anything that isn’t clear.",
  "Say the slow way and what it costs. It’s a real answer.",
  "Say what the slow way does again and again. That’s what the better way gets rid of.",
  "Say your plan in two or three sentences, and wait for a nod before you write.",
  "Go through one small example by hand. Then try nothing at all, one thing, and two the same.",
  "Give the time and the room, and say what n is.",
];
