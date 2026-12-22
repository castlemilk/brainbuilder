import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import {
  emptyFeedProfile,
  readFeedProfile,
  feedProfileKey,
  type FeedProfile,
} from "@brainbuilder/learning-model";
let latest: FeedProfile | undefined;
let loading: Promise<FeedProfile> | undefined;
let writes = Promise.resolve();
let readFailed = false;
export async function loadNativeFeed(): Promise<FeedProfile> {
  if (latest) return latest;
  if (loading) return loading;
  loading = (async () => {
    try {
      let raw: string | null = null;
      if (Platform.OS === "web")
        raw = globalThis.localStorage?.getItem(feedProfileKey) ?? null;
      else if (FileSystem.documentDirectory) {
        const path = `${FileSystem.documentDirectory}${feedProfileKey}.json`;
        const source = (await FileSystem.getInfoAsync(path)).exists
          ? path
          : `${path}.pending`;
        if ((await FileSystem.getInfoAsync(source)).exists)
          raw = await FileSystem.readAsStringAsync(source);
      }
      return (latest = readFeedProfile(raw ? JSON.parse(raw) : null));
    } catch {
      readFailed = true;
      return (latest = emptyFeedProfile());
    }
  })();
  return loading;
}
export function saveNativeFeed(profile: FeedProfile): Promise<void> {
  latest = profile;
  if (readFailed)
    return Promise.reject(
      new Error(
        "Saved preferences could not be read; existing data is preserved.",
      ),
    );
  const raw = JSON.stringify(profile);
  const write = writes
    .catch(() => {})
    .then(async () => {
      if (Platform.OS === "web") {
        if (!globalThis.localStorage) throw new Error("Storage unavailable");
        globalThis.localStorage.setItem(feedProfileKey, raw);
      } else {
        if (!FileSystem.documentDirectory)
          throw new Error("Storage unavailable");
        const path = `${FileSystem.documentDirectory}${feedProfileKey}.json`;
        await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
        await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
      }
    });
  writes = write;
  return write;
}
