import { arrive, readVisits, visitKind, visitsKey, type Visit, type Visits } from "@brainbuilder/learning-model";
import { useState } from "react";
import { getCourses } from "../courses/store";
import { getProgress, loadValue, saveValue } from "../adaptive/store";
import { getWorkshop } from "../workshop/store";

/** Called once when the app opens. */
export function startVisit() {
  const now = Date.now(), before = readVisits(loadValue(visitsKey)), after = arrive(before, now);
  if (after !== before) saveValue(visitsKey, after);
}
export const getVisits = (): Visits | undefined => readVisits(loadValue(visitsKey));
export const hasBegun = () => Object.keys(getWorkshop().machines).length > 0 || Object.keys(getCourses().lessons).length > 0 || getProgress().studyDates.length > 0;
export const getVisit = (): Visit => visitKind(getVisits(), hasBegun());
/** new, today, back (another day) or away (two weeks or more). It holds still while a page is open, so nothing moves under somebody's thumb. */
export const useVisit = () => useState(getVisit)[0];
/** Keeps the record up to date while the app stays open, and starts a new visit when a tab that's been open for days is looked at again. */
export function followVisits() {
  document.addEventListener("visibilitychange", startVisit);
  return () => document.removeEventListener("visibilitychange", startVisit);
}
