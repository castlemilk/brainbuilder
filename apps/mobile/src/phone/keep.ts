import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { carryOver } from "./carry-over";

/**
 * Everything somebody's done, kept on the phone. The web app's own code reads and writes `localStorage`, so this puts
 * one there that's backed by a file for each key. It's the only copy: the pages drawn from the web app are handed what's
 * in it when they open, and hand back every change.
 */
type Values = Record<string, string>;
export type KeepChange = { key: string; value: string | null };
export type Files = { list(): Promise<string[]>; read(name: string): Promise<string>; write(name: string, text: string): Promise<void>; remove(name: string): Promise<void> };

const ours = "brainbuilder.";
/** File names can't hold a colon everywhere, and some keys have one. */
export const fileFor = (key: string) => `${key.replace(/:/g, "~")}.json`;
export const keyFor = (file: string) => /^(brainbuilder\..+)\.json$/.exec(file)?.[1].replace(/~/g, ":");

const onDisk: Files = {
  list: () => FileSystem.readDirectoryAsync(FileSystem.documentDirectory!),
  read: (name) => FileSystem.readAsStringAsync(FileSystem.documentDirectory! + encodeURIComponent(name)),
  // Written beside the old one and moved over it, so being closed half way through can't lose both.
  async write(name, text) {
    const to = FileSystem.documentDirectory! + encodeURIComponent(name);
    await FileSystem.writeAsStringAsync(`${to}.pending`, text);
    await FileSystem.moveAsync({ from: `${to}.pending`, to });
  },
  remove: (name) => FileSystem.deleteAsync(FileSystem.documentDirectory! + encodeURIComponent(name), { idempotent: true }),
};

export function createKeep(files: Files) {
  const values = new Map<string, string>(), waiting = new Map<string, string | null>();
  const watching = new Set<(change: KeepChange) => void>(), unreadable = new Set<string>();
  let writing: Promise<void> | undefined, trouble = false;
  /** One write at a time for the whole keep, and only the latest value of each key. */
  async function flush() {
    const failed = new Map<string, string | null>();
    while (waiting.size) {
      const [[key, value]] = waiting;
      waiting.delete(key);
      try { await (value === null ? files.remove(fileFor(key)) : files.write(fileFor(key), value)); failed.delete(key); }
      catch { failed.set(key, value); }
    }
    // A full phone can be emptied, so what didn't go in waits for the next write or the next time the app's opened up.
    for (const [key, value] of failed) waiting.set(key, value);
    trouble = failed.size > 0 || unreadable.size > 0;
    writing = undefined;
  }
  function put(key: string, value: string | null) {
    if (unreadable.has(key)) throw new Error(`What's saved in ${key} couldn't be read, so it's left as it is.`);
    if (value === null) values.delete(key); else values.set(key, value);
    if (key.startsWith(ours)) { waiting.set(key, value); writing ??= flush(); }
    for (const tell of watching) tell({ key, value });
  }
  return {
    /** Reads every file once. One that can't be read is left alone, and nothing's written over it. */
    async open() {
      const names = await files.list().catch(() => [] as string[]), found = new Set(names);
      const wanted = names.flatMap((name) => { const key = keyFor(name.replace(/\.pending$/, "")); return key && !(name.endsWith(".pending") && found.has(fileFor(key))) ? [{ key, name }] : []; });
      await Promise.all(wanted.map(async ({ key, name }) => { try { values.set(key, await files.read(name)); } catch { unreadable.add(key); trouble = true; } }));
    },
    /** Throws for a file that's there but couldn't be read. The shared code takes that to mean "don't save over this". */
    get(key: string) { if (unreadable.has(key)) throw new Error(`What's saved in ${key} couldn't be read.`); return values.get(key) ?? null; },
    unreadable: () => [...unreadable],
    set: (key: string, value: string) => put(key, value),
    remove: (key: string) => { if (values.has(key)) put(key, null); },
    all: (): Values => Object.fromEntries(values),
    watch(tell: (change: KeepChange) => void) { watching.add(tell); return () => { watching.delete(tell); }; },
    /** Has another go at anything that didn't save. */
    save: () => (waiting.size ? (writing ??= flush()) : writing ?? Promise.resolve()),
    settled: () => writing ?? Promise.resolve(),
    get trouble() { return trouble; },
  };
}
export type Keep = ReturnType<typeof createKeep>;

/** The parts of `localStorage` and `window` the shared code uses, for somewhere that has neither. */
export function putInPlace(keep: Keep, scope: Record<string, unknown>) {
  scope.localStorage = {
    getItem: keep.get, setItem: (key: string, value: string) => keep.set(key, String(value)), removeItem: keep.remove,
    key: (at: number) => Object.keys(keep.all())[at] ?? null, get length() { return Object.keys(keep.all()).length; },
    clear: () => { for (const key of Object.keys(keep.all())) keep.remove(key); },
  };
  if (typeof scope.addEventListener === "function") return;
  const listening = new Map<string, Set<(event: { type: string }) => void>>();
  scope.addEventListener = (type: string, tell: (event: { type: string }) => void) => { listening.set(type, (listening.get(type) ?? new Set()).add(tell)); };
  scope.removeEventListener = (type: string, tell: (event: { type: string }) => void) => { listening.get(type)?.delete(tell); };
  scope.dispatchEvent = (event: { type: string }) => { for (const tell of [...(listening.get(event.type) ?? [])]) tell(event); return true; };
  scope.Event ??= class { constructor(readonly type: string) {} };
}

/** In a browser there's a real `localStorage` already, and the pages share it, so nothing has to be carried across. */
export const isBrowser = Platform.OS === "web";
export const keep = createKeep(onDisk);
let opening: Promise<void> | undefined;
export const openKeep = () => (opening ??= (async () => {
  if (isBrowser) return;
  putInPlace(keep, globalThis as unknown as Record<string, unknown>);
  if (FileSystem.documentDirectory) await keep.open();
  carryOver(keep);
})());
