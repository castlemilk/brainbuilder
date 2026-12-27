import type { CodingProblem } from "../coding";
import { linkedProblems } from "./linked";
import { orderProblems } from "./order";
import { rowProblems } from "./rows";
import { sets } from "./sets";
export { moreCases } from "./older";

export type { HereCase, HereChecks } from "./make";
/** Problems written for the interview course. The page checks these itself, because the server only knows the first 58. */
export const hereProblems: readonly CodingProblem[] = [...rowProblems, ...orderProblems, ...linkedProblems, ...Object.values(sets).flat()];
