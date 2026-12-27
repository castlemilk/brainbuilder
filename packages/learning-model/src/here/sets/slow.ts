import { plainly as lists } from "./lists.slow";
import { plainly as listsFar } from "./lists-far.slow";
import { plainly as trees } from "./trees.slow";
import { plainly as ordered } from "./ordered.slow";
import { plainly as chainsPiles } from "./chains-piles.slow";
import { plainly as words } from "./words.slow";
import { plainly as networks } from "./networks.slow";
import { plainly as building } from "./building.slow";
import type { Slow } from "../slow";

export const slowSets: Slow = { ...lists, ...listsFar, ...trees, ...ordered, ...chainsPiles, ...words, ...networks, ...building };
