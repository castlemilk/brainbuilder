import type { CodingProblem } from "../coding";
import cards from "./cards.json";
import { files } from "./sets";
export { moreCases } from "./older";

export type { HereCase, HereChecks } from "./make";
/** What a list needs to know about a problem. The rest of it is in its set's file. */
export type Card = Pick<CodingProblem, "id" | "title" | "category" | "difficulty" | "ask" | "summary" | "functionName" | "lessonIds" | "testCount"> & { set: string; approach?: string };
export const cardOf = (set: string, { id, title, category, difficulty, ask, summary, functionName, lessonIds, testCount, here }: CodingProblem): Card => ({ id, set, title, category, difficulty, ask, summary, functionName, lessonIds, testCount, ...(here?.approach && { approach: here.approach }) });
const start = ({ set: _, approach, ...card }: Card): CodingProblem => ({
  ...card, prompt: "", objectives: [], constraints: [], examples: [], hints: [], explanation: "", walkthrough: [], complexity: { time: "", space: "" },
  starterCode: { javascript: "", python: "" }, solutions: { javascript: "", python: "" }, hiddenTestCount: 0, tests: [], here: { cases: [], ...(approach && { approach }) },
});
/**
 * Problems the page checks itself, because the server only knows the first 58. There are a lot of them, so to begin with
 * each has only what's on its card, from `cards.json`. `loadProblem` fetches the rest and fills in the same object.
 */
export const hereProblems: readonly CodingProblem[] = (cards as Card[]).map(start);
const setOf = new Map((cards as Card[]).map((card) => [card.id, card.set])), byId = new Map(hereProblems.map((one) => [one.id, one]));
const ready = new Set<string>(), coming = new Map<string, Promise<void>>();
function loadSet(set: string): Promise<void> {
  const now = coming.get(set) ?? files[set]().then((problems) => { for (const one of problems) Object.assign(byId.get(one.id)!, one); ready.add(set); }).catch((error: unknown) => { coming.delete(set); throw error; });
  coming.set(set, now); return now;
}
/** The set a problem's in, if it's one of these. */
export const setOfProblem = (id: string) => setOf.get(id);
/** Fetches everything about a problem. Hands back nothing at all when it's already here. */
export const loadProblem = (id: string): Promise<void> | undefined => { const set = setOf.get(id); return set === undefined || ready.has(set) ? undefined : loadSet(set); };
/** Every problem in full, for the checks that go through them all. */
export const loadEveryProblem = async () => { await Promise.all(Object.keys(files).map(loadSet)); };
