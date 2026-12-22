import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { createReminderRepository, remindersKey } from "@brainbuilder/learning-model";
export const reminderRepository = createReminderRepository({
  read: async () => {
    if (Platform.OS === "web") { if (!globalThis.localStorage) throw new Error("Storage unavailable"); return globalThis.localStorage.getItem(remindersKey); }
    if (!FileSystem.documentDirectory) throw new Error("Storage unavailable");
    const path = `${FileSystem.documentDirectory}${remindersKey}.json`;
    const committed = await FileSystem.getInfoAsync(path);
    const source = committed.exists ? path : `${path}.pending`;
    return committed.exists || (await FileSystem.getInfoAsync(source)).exists ? FileSystem.readAsStringAsync(source) : null;
  },
  write: async raw => {
    if (Platform.OS === "web") { if (!globalThis.localStorage) throw new Error("Storage unavailable"); globalThis.localStorage.setItem(remindersKey, raw); return; }
    if (!FileSystem.documentDirectory) throw new Error("Storage unavailable");
    const path = `${FileSystem.documentDirectory}${remindersKey}.json`;
    await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
    await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
  }
});
