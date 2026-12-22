import { enough, onlyIf, peachSorter, selfTuner } from "./choosing";
import { halfAndHalf, twentyQuestions, wayHome } from "./finding";
import { drawerFinder, nextPlease, undoTube } from "./remembering";
import { pegBoard, twoHeads } from "./thinking";
import type { AnyMachine, MachineId } from "./types";

export type Chapter = { id: string; title: string; story: string; finished: string; machines: readonly MachineId[] };
/** The line, in the order it builds a mind. Each chapter ends with something the apprentice couldn't do before. */
export const chapters: readonly Chapter[] = [
  { id: "choosing", title: "Choosing", story: "There’s an empty head on the bench. It can’t tell a ripe peach from a cricket ball. Start there.", finished: "It can weigh things up, learn from a mistake and follow a rule.", machines: ["peach-sorter", "self-tuner", "only-if", "enough"] },
  { id: "remembering", title: "Remembering", story: "It makes good choices and forgets them straight away. Give it somewhere to keep things.", finished: "It can go back a step, wait its turn and put its hand on anything it’s stored.", machines: ["undo-tube", "next-please", "drawer-finder"] },
  { id: "finding", title: "Finding", story: "It remembers plenty. Now it needs to get to the right thing without looking at everything.", finished: "It can halve a problem, ask a useful question and find the quickest way.", machines: ["half-and-half", "twenty-questions", "way-home"] },
  { id: "thinking", title: "Thinking ahead", story: "Everything works on its own. Join it up and see what it can do.", finished: "It plans, it thinks in steps, and you know what’s behind every bit of it.", machines: ["peg-board", "two-heads"] },
];
export const machines: readonly AnyMachine[] = [peachSorter, selfTuner, onlyIf, enough, undoTube, nextPlease, drawerFinder, halfAndHalf, twentyQuestions, wayHome, pegBoard, twoHeads];
export const machine = (id: string) => machines.find((one) => one.id === id);
export const chapterOf = (id: MachineId) => chapters.find((chapter) => chapter.machines.includes(id))!;

/** Where a machine leads in the deeper courses and the coding exercises. */
export const deeper: Record<MachineId, { lessons: readonly string[]; practice: readonly string[] }> = {
  "peach-sorter": { lessons: [], practice: [] },
  "self-tuner": { lessons: [], practice: [] },
  "only-if": { lessons: [], practice: ["balanced-brackets"] },
  enough: { lessons: [], practice: ["pair-indices"] },
  "undo-tube": { lessons: [], practice: ["balanced-brackets", "minimum-stack", "warmer-days"] },
  "next-please": { lessons: [], practice: ["queue-from-stacks", "hop-distances"] },
  "drawer-finder": { lessons: ["hash-table-load"], practice: ["pair-indices", "first-unique", "anagram-groups"] },
  "half-and-half": { lessons: ["binary-search-invariants"], practice: ["binary-first", "rotated-lookup"] },
  "twenty-questions": { lessons: ["tree-rotations"], practice: ["tree-height", "closest-search-value"] },
  "way-home": { lessons: [], practice: ["weighted-distances", "hop-distances"] },
  "peg-board": { lessons: [], practice: ["obstacle-paths", "fewest-coins", "edit-distance"] },
  "two-heads": { lessons: [], practice: [] },
};
