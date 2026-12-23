import { findingThingsFast } from "./courses/finding-things-fast";
import { whereTheRainGoes } from "./courses/where-the-rain-goes";
import type { KitCourse } from "./types";
import { algorithmsKit } from "./algorithms";
export * from "./types";
export * from "./words";
export * from "./progress";
export * from "./figures";
export * from "./check";
export * from "./hooks";
export { algorithmWords } from "./courses/algorithm-words";
export * from "./algorithms";
export { findingThingsFast, whereTheRainGoes };
export const kitCourses: readonly KitCourse[] = [findingThingsFast, whereTheRainGoes];
/** Everything made from the kit, the rebuilt algorithms lessons included. For anything that works on lessons rather than on whole courses. */
export const taughtCourses: readonly KitCourse[] = [...kitCourses, algorithmsKit];
export const kitCourse = (id: string) => kitCourses.find((course) => course.id === id);
export * from "./guide";
export * from "./explainers";
