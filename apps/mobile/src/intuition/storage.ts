import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { createIntuitionState, restoreIntuitionState, type IntuitionState, type IntuitionTopic } from "@brainbuilder/courseware";

export const nativeIntuitionStorageKey = "brainbuilder.native-intuition.v1";
export type NativeIntuitionData = { state: IntuitionState; notice?: string };
const latest = new Map<string, NativeIntuitionData>();
const loading = new Map<string, Promise<NativeIntuitionData>>();
const writes = new Map<string, Promise<void>>();
const unreadable = new Set<string>();
const identityFor = (topic: IntuitionTopic) => `${topic.id}.r${topic.revision}`;
const keyFor = (topic: IntuitionTopic) => `${nativeIntuitionStorageKey}.${identityFor(topic)}`;
function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === "object" && !Array.isArray(value); }

export function readNativeIntuition(topic: IntuitionTopic, value: unknown): IntuitionState {
  if (!record(value) || value.version !== 1 || !record(value.state)) throw new Error("Invalid saved intuition game");
  return restoreIntuitionState(topic, value.state);
}

export function loadNativeIntuition(topic: IntuitionTopic): Promise<NativeIntuitionData> {
  const identity = identityFor(topic);
  const cached = latest.get(identity);
  if (cached) return Promise.resolve(cached);
  const inFlight = loading.get(identity);
  if (inFlight) return inFlight;
  const pending = (async () => {
    try {
      let raw: string | null = null;
      const key = keyFor(topic);
      if (Platform.OS === "web") raw = globalThis.localStorage?.getItem(key) ?? null;
      else {
        if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
        const path = `${FileSystem.documentDirectory}${key}.json`;
        const source = (await FileSystem.getInfoAsync(path)).exists ? path : `${path}.pending`;
        if ((await FileSystem.getInfoAsync(source)).exists) raw = await FileSystem.readAsStringAsync(source);
      }
      const data = { state: raw ? readNativeIntuition(topic, JSON.parse(raw)) : createIntuitionState(topic) };
      latest.set(identity, data);
      return data;
    } catch {
      unreadable.add(identity);
      const data = { state: createIntuitionState(topic), notice: "Saved game progress could not be read. Existing files are preserved; you can still play during this visit." };
      latest.set(identity, data);
      return data;
    }
  })();
  loading.set(identity, pending);
  return pending;
}

export function saveNativeIntuition(topic: IntuitionTopic, state: IntuitionState): Promise<void> {
  const identity = identityFor(topic);
  latest.set(identity, { ...latest.get(identity), state });
  if (unreadable.has(identity)) return Promise.reject(new Error("Unreadable saved game progress is preserved"));
  const raw = JSON.stringify({ version: 1, state });
  const write = (writes.get(identity) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const key = keyFor(topic);
    if (Platform.OS === "web") {
      if (!globalThis.localStorage) throw new Error("Device storage unavailable");
      globalThis.localStorage.setItem(key, raw);
    } else {
      if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
      const path = `${FileSystem.documentDirectory}${key}.json`;
      await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
      await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
    }
  });
  writes.set(identity, write);
  return write;
}
