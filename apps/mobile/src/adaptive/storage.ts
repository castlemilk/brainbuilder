import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { activityRecordIsReadable, emptyAdaptiveState, parseLearningMaterial, readAdaptiveState, readSavedLearning, type AdaptiveState, type MicroLesson } from "@brainbuilder/learning-model";
export type NativeLearningData = { state: AdaptiveState; custom: MicroLesson[]; savedLessonIds?: string[]; courseProgress?: { started: boolean; completedLessonIds: string[]; enrollment?: unknown }; recoveryNotice?: string };
const key = "brainbuilder.native-adaptive.v1";
let writes = Promise.resolve();
let latest: NativeLearningData | undefined;
let loadFailed = false;
let loading: Promise<NativeLearningData> | undefined;
export async function loadNativeLearning(): Promise<NativeLearningData> {
  if (latest) return latest;
  if (loading) return loading;
  loading = (async () => {
    let raw: string | null = null;
    try {
      if (Platform.OS === "web") raw = globalThis.localStorage?.getItem(key) ?? null;
      else if (FileSystem.documentDirectory) {
        const path = `${FileSystem.documentDirectory}${key}.json`;
        const info = await FileSystem.getInfoAsync(path);
        if (info.exists) raw = await FileSystem.readAsStringAsync(path);
      }
      if (!raw) return latest = { state: emptyAdaptiveState(), custom: [] };
      const value = JSON.parse(raw) as { state: unknown; custom: unknown; savedLessonIds?: unknown; courseProgress?: { started?: unknown; completedLessonIds?: unknown; enrollment?: unknown } };
      const state = readAdaptiveState(value.state);
      const activityUnreadable = !activityRecordIsReadable(value.state);
      if (activityUnreadable) loadFailed = true;
      const courseProgress = { enrollment: value.courseProgress?.enrollment, started: value.courseProgress?.started === true, completedLessonIds: readSavedLearning(value.courseProgress?.completedLessonIds) };
      try { return latest = { state, courseProgress, savedLessonIds: readSavedLearning(value.savedLessonIds), ...(activityUnreadable ? { recoveryNotice: "Some practice records could not be read. Existing data is preserved; new practice stays in this visit." } : {}), custom: Array.isArray(value.custom) && value.custom.length ? parseLearningMaterial(JSON.stringify({ lessons: value.custom })) : [] }; }
      catch { loadFailed = true; return latest = { state, custom: [], recoveryNotice: "Your saved material could not be read. Existing data is preserved; new practice stays in this visit." }; }
    } catch {
      loadFailed = true;
      return latest = { state: emptyAdaptiveState(), custom: [], recoveryNotice: "Saved learning could not be loaded. Existing data is preserved; new practice stays in this visit." };
    }
  })();
  return loading;
}
export function saveNativeLearning(value: NativeLearningData): Promise<void> {
  // Retain current state across tab changes even if a write fails.
  latest = value;
  if (loadFailed) return Promise.reject(new Error("Existing unreadable storage has been preserved"));
  const raw = JSON.stringify({ state: value.state, custom: value.custom, courseProgress: value.courseProgress, savedLessonIds: readSavedLearning(value.savedLessonIds) });
  const write = writes.catch(() => {}).then(async () => {
    if (Platform.OS === "web") { if (!globalThis.localStorage) throw new Error("Storage unavailable"); globalThis.localStorage.setItem(key, raw); }
    else {
      if (!FileSystem.documentDirectory) throw new Error("Storage unavailable");
      const path = `${FileSystem.documentDirectory}${key}.json`;
      await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
      await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
    }
  });
  writes = write;
  return write;
}
