jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
import { emptyNativeCodingState, readNativeCodingState } from "./storage";

function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => { jest.clearAllMocks(); (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined); (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined); });
it("recovers a pending write when the committed progress file is absent", async () => {
  const state = { ...emptyNativeCodingState(), language: "python" as const, drafts: { sum: { python: "def sum(values):\n    return 0" } } };
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async (path: string) => ({ exists: path.endsWith(".pending") }));
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify(state));
  const storage = freshStorage();
  expect((await storage.loadNativeCoding()).state).toEqual(state);
  expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(".pending"));
});
it("preserves unreadable saved code and maintains session drafts without overwriting the file", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("{broken");
  const storage = freshStorage();
  expect((await storage.loadNativeCoding()).notice).toMatch(/preserved/);
  const next = { ...emptyNativeCodingState(), drafts: { sum: { javascript: "return 1" } } };
  await expect(storage.saveNativeCoding(next)).rejects.toThrow(/preserved/);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect((await storage.loadNativeCoding()).state.drafts).toEqual(next.drafts);
});
it("writes drafts and completions atomically and retains the latest snapshot while writes finish", async () => {
  const storage = freshStorage();
  const state = { ...emptyNativeCodingState(), completed: { sum: { language: "javascript" as const, completedAt: "2026-10-05T00:00:00.000Z" } } };
  const pending = storage.saveNativeCoding(state);
  expect((await storage.loadNativeCoding()).state.completed.sum).toEqual(state.completed.sum);
  await pending;
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(".pending"), JSON.stringify(state));
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: expect.stringContaining(".pending"), to: expect.stringContaining(".json") });
});
it("rejects malformed completion and draft data", () => {
  expect(() => readNativeCodingState({ ...emptyNativeCodingState(), completed: { sum: { language: "javascript", completedAt: "not a date" } } })).toThrow();
  expect(() => readNativeCodingState({ ...emptyNativeCodingState(), drafts: { sum: { python: 42 } } })).toThrow();
  expect(() => readNativeCodingState({ ...emptyNativeCodingState(), version: 2 })).toThrow();
});
