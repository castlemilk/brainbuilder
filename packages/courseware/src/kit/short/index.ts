import type { KitCourse, ShortLesson } from "../types";
import { countAgain, countTheChance, noMemory, tenGoes } from "./chance";
import { askEarly, ballGame, busAtTheWindow, catBook, howMuchHelp, towerFalls } from "./children";
import { firstGlance, whoWroteThis } from "./everyday";
import { dropOfWater, heronsLunch } from "./science";
import { cutTheSearch, undo } from "./software";

/** The two-minute lessons, by the id each has always had, so links, saved lessons and what somebody's finished keep working. */
export const shortLessons: readonly ShortLesson[] = [cutTheSearch, undo, dropOfWater, heronsLunch, firstGlance, whoWroteThis, ballGame, busAtTheWindow, catBook, howMuchHelp, towerFalls, askEarly, countTheChance, noMemory, countAgain, tenGoes];
const byId = new Map(shortLessons.map((lesson) => [lesson.id, lesson]));
export const shortLesson = (id: string) => byId.get(id);
/** Wrapped as a course, so the same checks can read them. */
export const shortCourse: KitCourse = { id: "short", version: 1, title: "Short lessons", subject: "Mixed", picture: "tray", promise: "One idea each, in about two minutes.", opening: "", can: [], terms: [], lessons: shortLessons, sources: [] };
export { blueRun, chanceWords, jarAfter } from "./chance";
export { passedOn } from "./science";
