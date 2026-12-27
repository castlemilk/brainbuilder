import * as lists from "./lists";
import * as listsFar from "./lists-far";
import * as trees from "./trees";
import * as ordered from "./ordered";
import * as chainsPiles from "./chains-piles";
import * as words from "./words";
import * as networks from "./networks";
import * as building from "./building";

/** Answers for each set of problems in `learning-model/src/here/sets`, by the same names. */
export const sets = { lists, "lists-far": listsFar, trees, ordered, "chains-piles": chainsPiles, words, networks, building } as const;
