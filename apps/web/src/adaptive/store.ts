import { useEffect, useState } from "react";
import {
  adaptiveStorageKey,
  activityRecordIsReadable,
  savedLearningKey,
  readSavedLearning,
  materialStorageKey,
  microLessons,
  parseLearningMaterial,
  readAdaptiveState,
  type AdaptiveState,
  type MicroLesson,
} from "@brainbuilder/learning-model";
import { shortLesson } from "@brainbuilder/courseware/kit";
/** The two-minute lessons as this app teaches them. The phone app still reads the older wording. */
export const builtInLessons: MicroLesson[] = microLessons.map((lesson) => { const now = shortLesson(lesson.id); return now ? { ...lesson, title: now.title, idea: now.keeps[0].idea, takeaway: now.keeps[0].idea } : lesson; });
export const learningChanged = "brainbuilder:learning-changed";
const memory = new Map<string, unknown>();
const memoryOnly = new Set<string>();
const unreadable = new Set<string>();
export function loadValue(key: string): unknown {
  try {
    const stored = localStorage.getItem(key);
    if (!memoryOnly.has(key)) unreadable.delete(key);
    return memoryOnly.has(key)
      ? memory.get(key)
      : stored
        ? JSON.parse(stored)
        : undefined;
  } catch {
    unreadable.add(key);
    return memory.get(key);
  }
}
export function saveValue(key: string, value: unknown): boolean {
  memory.set(key, value);
  let saved = true;
  try {
    if (unreadable.has(key)) throw new Error("Preserve unreadable learning data");
    localStorage.setItem(key, JSON.stringify(value));
    memoryOnly.delete(key);
  } catch {
    saved = false;
    memoryOnly.add(key);
  }
  window.dispatchEvent(new Event(learningChanged));
  return saved;
}
/** Stops later saves from overwriting data this version can't make sense of. */
export const preserveUnreadable = (key: string) => { unreadable.add(key); };
export function getSavedLessons() {
  const value=loadValue(savedLearningKey);
  if (value!=null && (!Array.isArray(value)||value.some(id=>typeof id!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)))) unreadable.add(savedLearningKey);
  return readSavedLearning(value);
}
export function setSavedLessons(ids: string[]) { return saveValue(savedLearningKey, readSavedLearning(ids)); }
export function getProgress() {
  const value=loadValue(adaptiveStorageKey) as {version?:number;concepts?:Record<string,unknown>}|undefined;
  const state=readAdaptiveState(value);
  if (value!=null && !activityRecordIsReadable(value)) unreadable.add(adaptiveStorageKey);
  return state;
}
export function getCustomLessons(): MicroLesson[] {
  const value = loadValue(materialStorageKey);
  if (value==null || (Array.isArray(value)&&value.length===0)) return [];
  try {
    return parseLearningMaterial(JSON.stringify({ lessons: value }));
  } catch {
    unreadable.add(materialStorageKey);
    return [];
  }
}
export function getLessons() {
  return [...builtInLessons, ...getCustomLessons()];
}
export function preflightLessons(input: string) {
  const incoming = parseLearningMaterial(input);
  const existing = getLessons();
  if (incoming.some((l) => existing.some((e) => e.id === l.id)))
    throw new Error(
      "A lesson with this ID already exists. Give the new lesson a different ID before importing.",
    );
  const custom = [...getCustomLessons(), ...incoming];
  if (custom.length > 20)
    throw new Error(
      "Your library holds 20 custom lessons. Export your material before replacing a pack.",
    );
  parseLearningMaterial(JSON.stringify({ lessons: custom }));
  return { incoming, custom };
}
export function importLessons(input: string) {
  const { incoming, custom } = preflightLessons(input);
  const saved = saveValue(materialStorageKey, custom);
  return { lessons: incoming, saved };
}
function learningSnapshot(){const state=getProgress(),savedLessonIds=getSavedLessons(),lessons=getLessons();return {state,savedLessonIds,lessons,unavailable:{progress:unreadable.has(adaptiveStorageKey)||unreadable.has(materialStorageKey),saved:unreadable.has(savedLearningKey)||unreadable.has(materialStorageKey)},storageNotice:unreadable.size?"Some saved learning could not be read. Existing data is preserved. Changes to affected records stay in this visit. Built-in lessons are available.":""};}
export function useLearningStore() {
  const [snapshot, setSnapshot] = useState(learningSnapshot);
  useEffect(() => {
    const sync = () =>
      setSnapshot(learningSnapshot());
    window.addEventListener(learningChanged, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(learningChanged, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return {
    ...snapshot,
    save: (state: AdaptiveState) => saveValue(adaptiveStorageKey, state),
  };
}
