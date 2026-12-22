import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { dynamicProgrammingLessons, restoreDPWorkshop, type DPWorkshopState } from "@brainbuilder/courseware";

export interface NativeDPState {
  version: 1;
  selectedLessonId?: string;
  workshops: Record<string, DPWorkshopState>;
  drafts: Record<string, Record<string, string>>;
  tracePositions: Record<string, number>;
}
export type NativeDPData = { state: NativeDPState; notice?: string };
export const nativeDPStorageKey = "brainbuilder.native-dp.v1";
export function emptyNativeDPState(): NativeDPState { return { version: 1, workshops: {}, drafts: {}, tracePositions: {} }; }
function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === "object" && !Array.isArray(value); }
export function readNativeDPState(value: unknown): NativeDPState {
  if (!record(value) || value.version !== 1 || !record(value.workshops) || !record(value.drafts)) throw new Error("Invalid dynamic programming progress");
  if (value.tracePositions !== undefined && !record(value.tracePositions)) throw new Error("Invalid dynamic programming trace position");
  const state = emptyNativeDPState();
  if (typeof value.selectedLessonId === "string" && dynamicProgrammingLessons.some(lesson => lesson.id === value.selectedLessonId)) state.selectedLessonId = value.selectedLessonId;
  for (const lesson of dynamicProgrammingLessons) {
    const saved = value.workshops[lesson.id];
    if (saved !== undefined) state.workshops[lesson.id] = restoreDPWorkshop(lesson, saved);
    // Drafts belong to the revision whose challenge contracts accepted them.
    const sameRevision = record(saved) && saved.revision === lesson.revision;
    if (!sameRevision) continue;
    const position = record(value.tracePositions) ? value.tracePositions[lesson.id] : undefined;
    if (typeof position === "number" && Number.isInteger(position)) state.tracePositions[lesson.id] = Math.max(0, Math.min(lesson.trace.length - 1, position));
    for (const challenge of lesson.challenges) {
      const key = `${lesson.id}:${challenge.id}`;
      const draft = value.drafts[key];
      if (draft === undefined) continue;
      if (!record(draft)) throw new Error("Invalid dynamic programming draft");
      const fields = challenge.kind === "choice" ? ["choice"] : challenge.fields.map(field => field.id);
      const valid: Record<string, string> = {};
      for (const field of fields) {
        if (draft[field] === undefined) continue;
        if (typeof draft[field] !== "string" || draft[field].length > 100) throw new Error("Invalid dynamic programming answer");
        Object.defineProperty(valid, field, { value: draft[field], enumerable: true, configurable: true, writable: true });
      }
      state.drafts[key] = valid;
    }
  }
  return state;
}
let latest: NativeDPData | undefined;
let loading: Promise<NativeDPData> | undefined;
let writes = Promise.resolve();
let readFailed = false;
export function loadNativeDP(): Promise<NativeDPData> {
  if (latest) return Promise.resolve(latest);
  if (loading) return loading;
  loading = (async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web") raw = globalThis.localStorage?.getItem(nativeDPStorageKey) ?? null;
      else {
        if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
        const path = `${FileSystem.documentDirectory}${nativeDPStorageKey}.json`;
        const source = (await FileSystem.getInfoAsync(path)).exists ? path : `${path}.pending`;
        if ((await FileSystem.getInfoAsync(source)).exists) raw = await FileSystem.readAsStringAsync(source);
      }
      return latest = { state: raw ? readNativeDPState(JSON.parse(raw)) : emptyNativeDPState() };
    } catch {
      readFailed = true;
      return latest = { state: emptyNativeDPState(), notice: "Saved dynamic programming progress could not be read. Existing files are preserved; this visit remains available." };
    }
  })();
  return loading;
}
export function saveNativeDP(state: NativeDPState): Promise<void> {
  latest = { ...latest, state };
  if (readFailed) return Promise.reject(new Error("Unreadable saved dynamic programming progress is preserved"));
  const raw = JSON.stringify(state);
  const write = writes.catch(() => {}).then(async () => {
    if (Platform.OS === "web") {
      if (!globalThis.localStorage) throw new Error("Device storage unavailable");
      globalThis.localStorage.setItem(nativeDPStorageKey, raw);
    } else {
      if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
      const path = `${FileSystem.documentDirectory}${nativeDPStorageKey}.json`;
      await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
      await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
    }
  });
  writes = write;
  return write;
}
