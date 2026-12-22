import * as FileSystem from "expo-file-system/legacy";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { emptyWorkshop, readWorkshop, recordStudyDay, workshopIsReadable, workshopStorageKey, type Workshop } from "@brainbuilder/learning-model";
import { loadNativeLearning, saveNativeLearning } from "../adaptive/storage";

type Held = { workshop: Workshop; ready: boolean; notice: string };
let held: Held = { workshop: emptyWorkshop(), ready: false, notice: "" };
let loading: Promise<void> | undefined;
let writes = Promise.resolve();
let preserve = false;
const listeners = new Set<() => void>();
function hold(next: Partial<Held>) { held = { ...held, ...next }; for (const tell of [...listeners]) tell(); }
const file = () => {
  if (!FileSystem.documentDirectory) throw new Error("Device storage unavailable");
  return `${FileSystem.documentDirectory}${workshopStorageKey}.json`;
};
async function read(): Promise<string | null> {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(workshopStorageKey) ?? null;
  const path = file();
  // A save that stopped half way leaves only the pending copy behind.
  for (const source of [path, `${path}.pending`]) if ((await FileSystem.getInfoAsync(source)).exists) return FileSystem.readAsStringAsync(source);
  return null;
}
async function write(raw: string) {
  if (Platform.OS === "web") { if (!globalThis.localStorage) throw new Error("Device storage unavailable"); globalThis.localStorage.setItem(workshopStorageKey, raw); return; }
  const path = file();
  await FileSystem.writeAsStringAsync(`${path}.pending`, raw);
  await FileSystem.moveAsync({ from: `${path}.pending`, to: path });
}
export function loadWorkshop() {
  return loading ??= (async () => {
    try {
      const raw = await read();
      const value: unknown = raw ? JSON.parse(raw) : undefined;
      if (raw && !workshopIsReadable(value)) throw new Error("Unreadable workshop");
      hold({ workshop: readWorkshop(value), ready: true });
    } catch {
      preserve = true;
      hold({ ready: true, notice: "Your saved machines couldn’t be read. The old file is kept as it is, and anything you build now lasts for this visit." });
    }
  })();
}
export const getWorkshop = () => held.workshop;
export function changeWorkshop(change: (workshop: Workshop) => Workshop) {
  const next = change(held.workshop);
  if (next === held.workshop) return;
  hold({ workshop: next });
  if (preserve) return;
  writes = writes.then(() => write(JSON.stringify(held.workshop))).then(
    () => { if (held.notice) hold({ notice: "" }); },
    () => hold({ notice: "This device couldn’t save your last change. It’s here for this visit." }),
  );
}
/** Building or retuning a machine is a day's practice like any other. */
export async function countToday() {
  try { const data = await loadNativeLearning(); await saveNativeLearning({ ...data, state: recordStudyDay(data.state) }); } catch { /* The practice screens say when saving isn't working. */ }
}
const subscribe = (listener: () => void) => { listeners.add(listener); void loadWorkshop(); return () => { listeners.delete(listener); }; };
export const useWorkshop = () => useSyncExternalStore(subscribe, () => held, () => held);
/** Tests start from an empty bench. */
export function forgetWorkshop() { held = { workshop: emptyWorkshop(), ready: false, notice: "" }; loading = undefined; writes = Promise.resolve(); preserve = false; }
