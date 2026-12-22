import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import type { CodingLanguage } from "@brainbuilder/learning-model";

export interface NativeCodingState {
  version: 1;
  language: CodingLanguage;
  drafts: Record<string, Partial<Record<CodingLanguage, string>>>;
  bookmarks: Record<string, true>;
  completed: Record<string, { language: CodingLanguage; completedAt: string }>;
}
export type NativeCodingData = { state: NativeCodingState; notice?: string };
export const nativeCodingStorageKey = "brainbuilder.native-coding.v1";
export function emptyNativeCodingState(): NativeCodingState {
  return { version: 1, language: "javascript", drafts: {}, bookmarks: {}, completed: {} };
}
function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === "object" && !Array.isArray(value); }
function isLanguage(value: unknown): value is CodingLanguage { return value === "javascript" || value === "python"; }
export function readNativeCodingState(value: unknown): NativeCodingState {
  if (!record(value) || value.version !== 1 || !isLanguage(value.language) || !record(value.drafts) || !record(value.bookmarks) || !record(value.completed)) throw new Error("Invalid coding progress");
  const state = emptyNativeCodingState();
  state.language = value.language;
  for (const [id, draft] of Object.entries(value.drafts)) {
    if (!record(draft)) throw new Error("Invalid coding draft");
    const saved: Partial<Record<CodingLanguage, string>> = {};
    for (const language of ["javascript", "python"] as const) {
      if (draft[language] !== undefined) {
        if (typeof draft[language] !== "string" || draft[language].length > 30000) throw new Error("Invalid coding draft");
        saved[language] = draft[language];
      }
    }
    Object.defineProperty(state.drafts, id, { value: saved, enumerable: true, configurable: true, writable: true });
  }
  for (const [id, bookmark] of Object.entries(value.bookmarks)) {
    if (bookmark !== true) throw new Error("Invalid coding bookmark");
    Object.defineProperty(state.bookmarks, id, { value: true, enumerable: true, configurable: true, writable: true });
  }
  for (const [id, completion] of Object.entries(value.completed)) {
    if (!record(completion) || !isLanguage(completion.language) || typeof completion.completedAt !== "string" || !Number.isFinite(Date.parse(completion.completedAt))) throw new Error("Invalid coding completion");
    Object.defineProperty(state.completed, id, { value: { language: completion.language, completedAt: completion.completedAt }, enumerable: true, configurable: true, writable: true });
  }
  return state;
}
let latest: NativeCodingData | undefined;
let loading: Promise<NativeCodingData> | undefined;
let writes = Promise.resolve();
let readFailed = false;
export function loadNativeCoding(): Promise<NativeCodingData> {
  if (latest) return Promise.resolve(latest);
  if (loading) return loading;
  loading = (async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web") raw = globalThis.localStorage?.getItem(nativeCodingStorageKey) ?? null;
      else {
        if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
        const path = `${FileSystem.documentDirectory}${nativeCodingStorageKey}.json`;
        const source = (await FileSystem.getInfoAsync(path)).exists ? path : `${path}.pending`;
        if ((await FileSystem.getInfoAsync(source)).exists) raw = await FileSystem.readAsStringAsync(source);
      }
      return latest = { state: raw ? readNativeCodingState(JSON.parse(raw)) : emptyNativeCodingState() };
    } catch {
      readFailed = true;
      return latest = { state: emptyNativeCodingState(), notice: "Saved code could not be read. Existing files are preserved; drafts and progress stay in this visit." };
    }
  })();
  return loading;
}
export function saveNativeCoding(state: NativeCodingState): Promise<void> {
  latest = { ...latest, state };
  if (readFailed) return Promise.reject(new Error("Existing unreadable saved code has been preserved"));
  const raw = JSON.stringify(state);
  const write = writes.catch(() => {}).then(async () => {
    if (Platform.OS === "web") {
      if (!globalThis.localStorage) throw new Error("Device storage unavailable");
      globalThis.localStorage.setItem(nativeCodingStorageKey, raw);
    } else {
      if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
      const path = `${FileSystem.documentDirectory}${nativeCodingStorageKey}.json`;
      await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
      await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
    }
  });
  writes = write;
  return write;
}
