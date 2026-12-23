import { dynamicProgrammingLessons, intuitionTopics } from "@brainbuilder/courseware";
import { algorithmsId } from "@brainbuilder/courseware/kit";
import { adaptiveStorageKey, codingProblems, materialStorageKey, savedLearningKey } from "@brainbuilder/learning-model";
import type { Keep } from "./keep";

/**
 * The first phone app kept some things its own way. This puts them where the web app's pages look, once, and only where
 * there's nothing already. The old files stay as they were.
 */
const doneKey = "brainbuilder.carried-over.v1";
type Bag = Record<string, unknown>;
const bag = (value: unknown): Bag | undefined => (value && typeof value === "object" && !Array.isArray(value) ? (value as Bag) : undefined);
const list = (value: unknown) => (Array.isArray(value) && value.length ? value : undefined);

export function carryOver(keep: Pick<Keep, "get" | "set">) {
  let missed = false;
  const read = (key: string) => { try { return bag(JSON.parse(keep.get(key) ?? "null")); } catch { missed = true; return undefined; } };
  const has = (key: string) => { try { return keep.get(key) !== null; } catch { return true; } };
  const put = (key: string, value: unknown) => { if (value !== undefined && !has(key)) keep.set(key, typeof value === "string" ? value : JSON.stringify(value)); };
  if (has(doneKey)) return;

  const learning = read("brainbuilder.native-adaptive.v1");
  if (learning) {
    put(adaptiveStorageKey, bag(learning.state));
    put(materialStorageKey, list(learning.custom));
    put(savedLearningKey, list(learning.savedLessonIds));
    const progress = bag(learning.courseProgress), finished = (list(progress?.completedLessonIds) ?? []).filter((id) => typeof id === "string");
    const enrolled = bag(progress?.enrollment) ?? (progress?.started === true ? { status: "active", completedLessons: Object.fromEntries(finished.map((id) => [id, true])) } : undefined);
    // It was the only course the old app could put anybody on.
    if (enrolled) put("brainbuilder.course-enrollments", { [algorithmsId]: enrolled });
  }

  const coding = read("brainbuilder.native-coding.v1");
  if (coding) {
    const known = new Set(codingProblems.map((problem) => problem.id)), solved: Record<string, string> = {};
    for (const [id, one] of Object.entries(bag(coding.completed) ?? {})) { const at = bag(one)?.completedAt; if (known.has(id) && typeof at === "string") solved[id] = at; }
    const bookmarks = Object.keys(bag(coding.bookmarks) ?? {}).filter((id) => known.has(id));
    if (Object.keys(solved).length || bookmarks.length) put("brainbuilder.coding.progress.v1", { solved, bookmarks });
    for (const [id, drafts] of Object.entries(bag(coding.drafts) ?? {})) for (const [language, code] of Object.entries(bag(drafts) ?? {})) if (known.has(id) && typeof code === "string") put(`brainbuilder.coding.draft.v1.${id}.${language}`, code);
    if (coding.language === "python" || coding.language === "javascript") put("brainbuilder.code-language", coding.language);
  }

  const dp = read("brainbuilder.native-dp.v1");
  if (dp) for (const lesson of dynamicProgrammingLessons) {
    const workshop = bag(bag(dp.workshops)?.[lesson.id]);
    if (!workshop) continue;
    const drafts = Object.fromEntries(lesson.challenges.flatMap((challenge) => { const draft = bag(bag(dp.drafts)?.[`${lesson.id}:${challenge.id}`]); return draft ? [[challenge.id, draft]] : []; }));
    const position = bag(dp.tracePositions)?.[lesson.id];
    put(`brainbuilder.dp.workshops.v1:${lesson.id}`, { workshop, drafts, traceIndex: typeof position === "number" ? position : 0 });
  }

  for (const topic of intuitionTopics) put(`brainbuilder.intuition.v1:${topic.id}:${topic.revision}`, bag(read(`brainbuilder.native-intuition.v1.${topic.id}.r${topic.revision}`)?.state));
  // A file that couldn't be read this time might be readable the next.
  if (!missed) keep.set(doneKey, "true");
}
