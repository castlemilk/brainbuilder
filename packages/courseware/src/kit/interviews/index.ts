import { algorithmWords } from "../courses/algorithm-words";
import type { KitCourse, KitLesson } from "../types";
import { basicsLessons } from "./lessons-basics";
import { buildLesson } from "./lessons-build";
import { graphsLesson } from "./lessons-graphs";
import { greedyLesson } from "./lessons-greedy";
import { tryingLesson } from "./lessons-trying";
import { heapLesson } from "./lessons-heap";
import { linksLesson } from "./lessons-links";
import { treesLesson } from "./lessons-trees";
import { hashLesson } from "./lessons-hash";
import { pointersLesson } from "./lessons-pointers";
import { intervalsLesson } from "./lessons-intervals";
import { searchLesson } from "./lessons-search";
import { stackLesson } from "./lessons-stack";
import { talkLessons } from "./lessons-talk";
import { startLessons } from "./lessons-start";
import { totalsLesson } from "./lessons-totals";
import { windowLesson } from "./lessons-window";
export * from "./patterns";
export * from "./unseen";
export * from "./talks";
export * from "./practice";
export * from "./timed";
export * from "./about-you";
export * from "./recap";
export { groundwork } from "./lessons-basics";

const lessons: readonly KitLesson[] = [...startLessons, hashLesson, pointersLesson, windowLesson, totalsLesson, stackLesson, searchLesson, intervalsLesson, linksLesson, treesLesson, heapLesson, graphsLesson, tryingLesson, buildLesson, greedyLesson, ...talkLessons, ...basicsLessons];
/** The words this course teaches, and where. */
const words: Readonly<Record<string, string>> = { array: "where-things-live", pointer: "where-things-live", "hash-map": "seen-it-before", "two-pointers": "two-places-at-once", "sliding-window": "stretch-and-squeeze", "prefix-sum": "one-take-away-another", stack: "waiting-on-top", queue: "waiting-on-top", "binary-search": "guess-and-halve", "linked-list": "hold-the-next-one", node: "hold-the-next-one", tree: "ask-each-side", dfs: "ask-each-side", bfs: "find-the-network", graph: "find-the-network", topological: "find-the-network", "dynamic-programming": "what-does-it-hold", memoization: "what-does-it-hold", greedy: "no-going-back", recursion: "ask-each-side", heap: "the-best-few", logarithmic: "how-many-halvings" };
/** The interview course: what they're listening for, then one lesson for each approach, on telling it apart, writing it and saying what it costs. */
export const codingInterviews: KitCourse = {
  id: "coding-interviews", version: 1, title: "Coding interviews", subject: "Computer science", picture: "notes-and-phone",
  promise: "Take a question you’ve never seen, pick a way to do it, write it, and say what it costs.",
  opening: "An interview question never tells you what it’s about. This course is for that moment: hearing what kind of problem it is, writing the answer with nobody helping, and explaining it as you go.",
  can: ["Hear which approach a new question wants, and say what gave it away", "Write each one from a blank page, with less help every time", "Say what it costs in time and in room, and why", "Find your own bugs before somebody else does", "Answer “tell me about a time when” with a story, and stop in time"],
  terms: algorithmWords.filter((term) => words[term.id]).map((term) => ({ ...term, lesson: words[term.id] })), lessons, sources: [],
};
