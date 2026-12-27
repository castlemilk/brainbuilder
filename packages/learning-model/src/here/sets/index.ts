import { problems as lists } from "./lists";
import { problems as listsFar } from "./lists-far";
import { problems as trees } from "./trees";
import { problems as ordered } from "./ordered";
import { problems as chainsPiles } from "./chains-piles";
import { problems as words } from "./words";
import { problems as networks } from "./networks";
import { problems as building } from "./building";

/** One file for each kind, so that they can be read and changed on their own. */
export const sets = { lists, "lists-far": listsFar, trees, ordered, "chains-piles": chainsPiles, words, networks, building } as const;
