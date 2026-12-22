import type { LearningHome } from "./index";
import type { MicroLesson } from "./adaptive";
export type BrowseKind = "all" | "course" | "path" | "lesson" | "lab";
export type BrowseState = { query: string; kind: BrowseKind; subject: string; limit: number };
export const emptyBrowseState = (): BrowseState => ({ query: "", kind: "all", subject: "", limit: 12 });
export const browseKinds = [{ id: "all", label: "All" }, { id: "course", label: "Courses" }, { id: "path", label: "Paths" }, { id: "lesson", label: "Lessons" }, { id: "lab", label: "Labs" }] as const;
export type BrowseCourse = { id: string; title: string; subtitle: string; units?: { title: string; lessons: { id: string; title: string; summary: string }[] }[] };
export type BrowseItem = { courseId?: string; id: string; kind: Exclude<BrowseKind, "all">; title: string; summary: string; subject: string; keywords: string; path: string };
export const browsePathSummary = (path: LearningHome["paths"][number]) => `${path.modules.length} ${path.modules.length === 1 ? "module" : "modules"} to explore`;
export const browseKindLabel = (kind: BrowseItem["kind"]) => ({ course: "Course", path: "Guided path", lesson: "Lesson", lab: "Lab" })[kind];
export const browseActionLabel = (item: BrowseItem) => item.id === "dynamic-programming" ? "Open Dynamic programming course" : item.id === "coding-practice" ? "Open coding practice" : `Open ${item.title}${item.kind === "course" ? " course" : ""}`;
export function buildBrowseCatalog(home: LearningHome, course: BrowseCourse, lessons: MicroLesson[], dpLessons: { id: string; title: string; summary: string }[] = []): BrowseItem[] {
  return [
    { id: course.id, title: course.title, summary: course.subtitle, subject: "Algorithms", kind: "course", keywords: `algorithms data structures complexity sorting searching trees graphs ${(course.units ?? []).flatMap(unit => unit.lessons.map(lesson => `${lesson.title} ${lesson.summary}`)).join(" ")}`, path: `/courses/${course.id}` },
    { id: "dynamic-programming", title: "Dynamic programming", summary: "Build states, trace recurrences and practice with worked examples.", subject: "Algorithms", kind: "course", keywords: `memoization tabulation fibonacci knapsack edit distance ${dpLessons.map(lesson => `${lesson.title} ${lesson.summary}`).join(" ")}`, path: "/courses/dynamic-programming" },
    { id: "coding-practice", title: "Coding practice", summary: "Write, run and check solutions to coding problems.", subject: "Algorithms", kind: "lab", keywords: "code interview practice", path: "/practice" },
    ...home.paths.map(path => ({ id: path.id, kind: "path" as const, title: path.title, summary: browsePathSummary(path), subject: path.title.toLowerCase().includes("algorithm") ? "Algorithms" : path.title, keywords: path.modules.map(module => module.title).join(" "), path: `/topics/${encodeURIComponent(path.id)}` })),
    ...lessons.map(lesson => ({ id: lesson.id, kind: "lesson" as const, title: lesson.title, summary: lesson.idea, subject: lesson.subject, keywords: `${lesson.example} ${lesson.takeaway} ${lesson.course?.title ?? ""}`, path: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1` })),
    ...(course.units ?? []).flatMap(unit => unit.lessons.map(lesson => ({ id: lesson.id, courseId: course.id, kind: "lesson" as const, title: lesson.title, summary: lesson.summary, subject: "Algorithms", keywords: unit.title, path: `/courses/${course.id}/lessons/${encodeURIComponent(lesson.id)}` }))),
    ...dpLessons.map(lesson => ({ id: lesson.id, courseId: "dynamic-programming", kind: "lesson" as const, title: lesson.title, summary: lesson.summary, subject: "Algorithms", keywords: "dynamic programming", path: `/courses/dynamic-programming/lessons/${encodeURIComponent(lesson.id)}` })),
    ...home.playgrounds.map(lab => ({ id: lab.id, kind: "lab" as const, title: lab.title, summary: lab.description, subject: lab.concept === "trees" ? "Data Structures" : ["sorting", "dynamic programming", "greedy algorithms", "union-find", "topological sort"].includes(lab.concept) || lab.concept.includes("algorithm") ? "Algorithms" : lab.concept, keywords: `${lab.concept} ${lab.interaction}`, path: `/play?lab=${encodeURIComponent(lab.id)}` })),
  ];
}
const normalize = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export function searchBrowseCatalog(items: BrowseItem[], state: BrowseState) {
  const words = normalize(state.query).split(/\s+/).filter(Boolean);
  return items.filter(item => (state.kind === "all" || item.kind === state.kind) && (!state.subject || item.subject === state.subject) && words.every(word => normalize(`${item.title} ${item.summary} ${item.subject} ${item.keywords}`).includes(word)));
}
