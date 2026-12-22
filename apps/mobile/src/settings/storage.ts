import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { readLearningPreferences, defaultLearningPreferences, type LearningPreferences } from "@brainbuilder/learning-model";

const key = "brainbuilder.preferences.v1";
let blocked = false;
let latest: { preferences: LearningPreferences; notice: string } | undefined;
let loading: Promise<{ preferences: LearningPreferences; notice: string }> | undefined;
let writes = Promise.resolve();

export function loadNativePreferences() {
  if (latest) return Promise.resolve(latest);
  if (loading) return loading;
  loading = (async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web") raw = globalThis.localStorage?.getItem(key) ?? null;
      else {
        if (!FileSystem.documentDirectory) throw new Error("Storage unavailable");
        const path = `${FileSystem.documentDirectory}${key}.json`;
        const committed = await FileSystem.getInfoAsync(path);
        const pending = committed.exists ? path : `${path}.pending`;
        if (committed.exists || (await FileSystem.getInfoAsync(pending)).exists) raw = await FileSystem.readAsStringAsync(pending);
      }
      return latest = { preferences: raw ? readLearningPreferences(JSON.parse(raw)) : defaultLearningPreferences(), notice: "" };
    } catch {
      blocked = true;
      return latest = { preferences: defaultLearningPreferences(), notice: "Your saved preferences could not be read. Existing data is preserved; changes stay in this visit." };
    }
  })();
  return loading;
}

export function saveNativePreferences(preferences: LearningPreferences): Promise<void> {
  const valid = readLearningPreferences(preferences);
  latest = { preferences: valid, notice: blocked ? "Existing saved preferences data is preserved; changes stay in this visit." : "" };
  if (blocked) return Promise.reject(new Error("Existing unreadable preferences is preserved"));
  const raw = JSON.stringify(valid);
  const write = writes.catch(() => {}).then(async () => {
    if (Platform.OS === "web") {
      if (!globalThis.localStorage) throw new Error("Storage unavailable");
      globalThis.localStorage.setItem(key, raw);
    } else {
      if (!FileSystem.documentDirectory) throw new Error("Storage unavailable");
      const path = `${FileSystem.documentDirectory}${key}.json`;
      await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
      await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
    }
  });
  writes = write;
  return write.catch(error => {
    if (latest?.preferences === valid) latest = { preferences: valid, notice: "Your preferences could not be saved. Changes stay in this visit; check device storage before closing the app." };
    throw error;
  });
}
