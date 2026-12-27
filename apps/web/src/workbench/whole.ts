import { loadAnswers } from "@brainbuilder/courseware/answers";
import { loadProblem, setOfProblem } from "@brainbuilder/learning-model";
import { use } from "react";

const both = new Map<string, Promise<unknown>>();
/** Waits until everything about a problem has been fetched. Lists only need its card, and pages that show the problem need all of it. */
export function useWholeProblem(id: string) {
  const parts = [loadProblem(id), loadAnswers(setOfProblem(id))].filter((part) => part !== undefined);
  // React picks a page up again where it stopped, and it has to find the page waiting on the same thing, even when that's arrived.
  if (!parts.length && !both.has(id)) return;
  const wait = both.get(id) ?? Promise.all(parts).catch((error: unknown) => { both.delete(id); throw error; });
  both.set(id, wait); use(wait);
}
