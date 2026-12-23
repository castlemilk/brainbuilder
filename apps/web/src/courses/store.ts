import { useEffect, useState } from "react";
import { coursesAreReadable, coursesKey, readCourses, type Courses } from "@brainbuilder/courseware/kit";
import { learningChanged, loadValue, preserveUnreadable, saveValue } from "../adaptive/store";

export function getCourses(): Courses {
  const value = loadValue(coursesKey);
  if (value != null && !coursesAreReadable(value)) preserveUnreadable(coursesKey);
  return readCourses(value);
}
/** Always works from what's saved now, so two tabs can't undo each other. */
export function changeCourses(change: (courses: Courses) => Courses) {
  const before = getCourses(), after = change(before);
  return after === before || saveValue(coursesKey, after);
}
export function useCourses() {
  const [courses, setCourses] = useState(getCourses);
  useEffect(() => {
    const sync = () => setCourses(getCourses());
    window.addEventListener(learningChanged, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(learningChanged, sync); window.removeEventListener("storage", sync); };
  }, []);
  return courses;
}
