jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
import { actOnIntuition, createIntuitionState, intuitionTopics } from "@brainbuilder/courseware";
import { readNativeIntuition } from "./storage";

function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => {
  jest.clearAllMocks();
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: false });
  (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined);
  (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined);
});
it("recovers a pending topic snapshot with unfinished selection and help evidence", async () => {
  const topic = intuitionTopics[0];
  let state = actOnIntuition(topic, createIntuitionState(topic), { type: "hint" });
  state = actOnIntuition(topic, state, { type: "toggle", id: topic.puzzles[0].board.tiles[0].id });
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async (path: string) => ({ exists: path.endsWith(".pending") }));
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify({ version: 1, state }));
  const storage = freshStorage();
  expect((await storage.loadNativeIntuition(topic)).state).toEqual(state);
  expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(`.${topic.id}.r${topic.revision}.json.pending`));
});
it("preserves an unreadable save while retaining new state during this visit", async () => {
  const topic = intuitionTopics[0];
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("{broken");
  const storage = freshStorage();
  expect((await storage.loadNativeIntuition(topic)).notice).toMatch(/preserved/);
  const state = actOnIntuition(topic, createIntuitionState(topic), { type: "hint" });
  await expect(storage.saveNativeIntuition(topic, state)).rejects.toThrow(/preserved/);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect((await storage.loadNativeIntuition(topic)).state).toEqual(state);
});
it("serializes rapid saves and keeps separate topic snapshots", async () => {
  const topic = intuitionTopics[0];
  const other = intuitionTopics[1];
  const storage = freshStorage();
  const first = createIntuitionState(topic);
  const second = actOnIntuition(topic, first, { type: "hint" });
  const firstWrite = storage.saveNativeIntuition(topic, first);
  const secondWrite = storage.saveNativeIntuition(topic, second);
  const otherWrite = storage.saveNativeIntuition(other, createIntuitionState(other));
  expect((await storage.loadNativeIntuition(topic)).state).toEqual(second);
  await Promise.all([firstWrite, secondWrite, otherWrite]);
  const topicWrites = (FileSystem.writeAsStringAsync as jest.Mock).mock.calls.filter(([path]) => path.includes(`.${topic.id}.r${topic.revision}.json.pending`));
  expect(topicWrites.map(([, raw]) => JSON.parse(raw).state)).toEqual([first, second]);
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: expect.stringContaining(`.${other.id}.r${other.revision}.json.pending`), to: expect.stringContaining(`.${other.id}.r${other.revision}.json`) });
});
it("uses shared revision validation and rejects malformed outer snapshots", () => {
  const topic = intuitionTopics[0];
  const state = actOnIntuition(topic, createIntuitionState(topic), { type: "hint" });
  expect(readNativeIntuition(topic, { version: 1, state })).toEqual(state);
  expect(readNativeIntuition(topic, { version: 1, state: { ...state, revision: topic.revision - 1 } })).toEqual(createIntuitionState(topic));
  expect(() => readNativeIntuition(topic, { version: 2, state })).toThrow();
  expect(() => readNativeIntuition(topic, { version: 1, state: [] })).toThrow();
});

it("does not return a previous topic revision from the memory cache", async () => {
  const topic = intuitionTopics[0];
  const revised = { ...topic, revision: topic.revision + 1 };
  const storage = freshStorage();
  const state = actOnIntuition(topic, createIntuitionState(topic), { type: "hint" });
  await storage.saveNativeIntuition(topic, state);
  expect((await storage.loadNativeIntuition(revised)).state).toEqual(createIntuitionState(revised));
  await storage.saveNativeIntuition(revised, createIntuitionState(revised));
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(`.${topic.id}.r${topic.revision + 1}.json.pending`), expect.any(String));
});
