import { getProblemTechniqueIds } from "@brainbuilder/courseware";
import { chapterOf, type Chapter } from "@brainbuilder/courseware/kit";
import { codingProblems, type CodingProblem } from "@brainbuilder/learning-model";

/** A problem lives in the chapter that teaches its main idea, and not in every chapter it leans on. */
const teaches = (problem: CodingProblem) => { const ids = getProblemTechniqueIds(problem.id); return ids.length ? ids : problem.lessonIds.slice(0, 1); };
export const problemsForChapter = (chapter: Chapter) => codingProblems.filter((problem) => teaches(problem).some((id) => chapter.lessons.includes(id)));
/** A few to try straight after a lesson: the ones it teaches, then the ones that use it in the same chapter. */
export function problemsForLesson(lesson: string, most = 4) {
  const direct = codingProblems.filter((problem) => teaches(problem).includes(lesson)), chapter = chapterOf(lesson);
  const nearby = chapter ? problemsForChapter(chapter).filter((problem) => !direct.includes(problem) && problem.lessonIds.includes(lesson)) : [];
  return [...direct, ...nearby].slice(0, Math.max(most, Math.min(direct.length, 5)));
}
