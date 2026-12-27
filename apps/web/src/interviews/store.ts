import { emptyInterviews, groundwork, interviewsAreReadable, interviewsKey, lessonKey, patterns, readInterviews, codingInterviews, type Courses, type Interviews, type PatternId, type Step } from "@brainbuilder/courseware/kit";
import { useEffect, useState } from "react";
import { learningChanged, loadValue, preserveUnreadable, saveValue } from "../adaptive/store";

export function getInterviews(): Interviews {
  const value = loadValue(interviewsKey);
  if (value != null && !interviewsAreReadable(value)) preserveUnreadable(interviewsKey);
  return value == null ? emptyInterviews() : readInterviews(value);
}
/** Always works from what's saved now, so two tabs can't undo each other. */
export const changeInterviews = (change: (state: Interviews) => Interviews) => saveValue(interviewsKey, change(getInterviews()));
export function useInterviews() {
  const [state, setState] = useState(getInterviews);
  useEffect(() => {
    const sync = () => setState(getInterviews());
    window.addEventListener(learningChanged, sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener(learningChanged, sync); window.removeEventListener("storage", sync); };
  }, []);
  return state;
}
export const interviewsHref = `/courses/${codingInterviews.id}`;
export const hrefOf = (step: Step) => step.do === "lesson" ? `${interviewsHref}/lessons/${step.lesson}` : step.do === "spot" ? "/interviews/spot" : step.do === "round" ? `/interviews/round/${step.problem}` : `/practice/${step.problem}/${step.do}`;
export const lessonDone = (courses: Courses, lesson: string) => !!courses.lessons[lessonKey(codingInterviews.id, lesson)]?.doneAt;
export const learnedIn = (courses: Courses): PatternId[] => patterns.filter((one) => lessonDone(courses, one.lesson)).map((one) => one.id);
/** The lessons before the first approach. */
export const opening = codingInterviews.lessons.map((one) => one.id).slice(0, codingInterviews.lessons.findIndex((one) => patterns.some((pattern) => pattern.lesson === one.id)));
/** And the ones after the last approach. */
export const closing = codingInterviews.lessons.map((one) => one.id).slice(1 + codingInterviews.lessons.map((one) => patterns.some((pattern) => pattern.lesson === one.id)).lastIndexOf(true)).filter((id) => !groundwork.some((one) => one.lesson === id));
