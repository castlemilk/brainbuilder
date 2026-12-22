import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { readLearnerProfile, type LearnerProfile } from "@brainbuilder/learning-model";

const key = "brainbuilder.learner-session";
let blocked = false;
let latest: { profile: LearnerProfile | null; notice: string } | undefined;
let loading: Promise<{ profile: LearnerProfile | null; notice: string }> | undefined;
let writes = Promise.resolve();

export function loadNativeProfile() {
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
      return latest = { profile: raw ? readLearnerProfile(JSON.parse(raw)) : null, notice: "" };
    } catch {
      blocked = true;
      return latest = { profile: null, notice: "Your saved profile could not be read. Existing data is preserved; changes stay in this visit." };
    }
  })();
  return loading;
}

export function saveNativeProfile(profile: LearnerProfile): Promise<void> {
  const valid = readLearnerProfile(profile);
  latest = { profile: valid, notice: blocked ? "Existing saved profile data is preserved; changes stay in this visit." : "" };
  if (blocked) return Promise.reject(new Error("Existing unreadable profile is preserved"));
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
    if (latest?.profile === valid) latest = { profile: valid, notice: "Your profile could not be saved. Changes stay in this visit; check device storage before closing the app." };
    throw error;
  });
}
