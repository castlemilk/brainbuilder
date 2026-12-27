import type { CodingProblem } from "../../coding";

/** One file for each kind, so that they can be read and changed on their own, and fetched only when one's opened. */
export const files: Readonly<Record<string, () => Promise<readonly CodingProblem[]>>> = {
  rows: () => import("../rows").then((file) => file.rowProblems), order: () => import("../order").then((file) => file.orderProblems),
  linked: () => import("../linked").then((file) => file.linkedProblems), branching: () => import("../branching").then((file) => file.branchingProblems),
  lists: () => import("./lists").then((file) => file.problems), "lists-far": () => import("./lists-far").then((file) => file.problems),
  trees: () => import("./trees").then((file) => file.problems), ordered: () => import("./ordered").then((file) => file.problems),
  "chains-piles": () => import("./chains-piles").then((file) => file.problems), words: () => import("./words").then((file) => file.problems),
  networks: () => import("./networks").then((file) => file.problems), building: () => import("./building").then((file) => file.problems),
};
