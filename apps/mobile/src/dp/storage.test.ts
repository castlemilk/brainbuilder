jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
import { createDPWorkshop, dynamicProgrammingLessons, submitDPChallenge, useDPHint, revealDPSolution } from "@brainbuilder/courseware";
import { emptyNativeDPState, readNativeDPState } from "./storage";

function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => { jest.clearAllMocks(); (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined); (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined); });
it("recovers a pending file and preserves attempts, hint use, solution reveal and unfinished answers", async () => {
  const lesson = dynamicProgrammingLessons[0];
  const challenge = lesson.challenges[0];
  const wrong = challenge.kind === "choice" ? { choice: challenge.options.find(option => option.id !== challenge.correctOptionId)!.id } : Object.fromEntries(challenge.fields.map(field => [field.id, String(field.expected + 1)]));
  const workshop = revealDPSolution(lesson, useDPHint(lesson, submitDPChallenge(lesson, createDPWorkshop(lesson), wrong)));
  const state = { ...emptyNativeDPState(), selectedLessonId: lesson.id, workshops: { [lesson.id]: workshop }, drafts: { [`${lesson.id}:${challenge.id}`]: wrong } };
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async (path: string) => ({ exists: path.endsWith(".pending") }));
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify(state));
  const storage = freshStorage();
  expect((await storage.loadNativeDP()).state).toEqual(state);
  expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(".pending"));
});
it("preserves an unreadable file and keeps new progress in memory without overwriting it", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("{broken");
  const storage = freshStorage();
  expect((await storage.loadNativeDP()).notice).toMatch(/preserved/);
  const lesson = dynamicProgrammingLessons[0];
  const next = { ...emptyNativeDPState(), workshops: { [lesson.id]: useDPHint(lesson, createDPWorkshop(lesson)) } };
  await expect(storage.saveNativeDP(next)).rejects.toThrow(/preserved/);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect((await storage.loadNativeDP()).state.workshops[lesson.id].evidence[lesson.challenges[0].id].hintsUsed).toBe(1);
});
it("writes an atomic snapshot and immediately retains the latest in-memory state", async () => {
  const lesson = dynamicProgrammingLessons[0];
  const storage = freshStorage();
  const next = { ...emptyNativeDPState(), selectedLessonId: lesson.id, workshops: { [lesson.id]: createDPWorkshop(lesson) } };
  const pending = storage.saveNativeDP(next);
  expect((await storage.loadNativeDP()).state).toEqual(next);
  await pending;
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(expect.stringContaining(".pending"), JSON.stringify(next));
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: expect.stringContaining(".pending"), to: expect.stringContaining(".json") });
});
it("resets changed content evidence and drafts while retaining current revision progress", () => {
  const first = dynamicProgrammingLessons[0];
  const second = dynamicProgrammingLessons[1];
  const current = useDPHint(second, createDPWorkshop(second));
  const state = readNativeDPState({ ...emptyNativeDPState(), workshops: { [first.id]: { ...createDPWorkshop(first), revision: first.revision - 1 }, [second.id]: current }, drafts: { [`${first.id}:${first.challenges[0].id}`]: { choice: "old-answer" } } });
  expect(state.workshops[first.id]).toEqual(createDPWorkshop(first));
  expect(state.workshops[second.id]).toEqual(current);
  expect(state.drafts).toEqual({});
});
it("rejects malformed outer progress and known challenge drafts", () => {
  const lesson = dynamicProgrammingLessons[0];
  const challenge = lesson.challenges[0];
  const field = challenge.kind === "choice" ? "choice" : challenge.fields[0].id;
  expect(() => readNativeDPState({ ...emptyNativeDPState(), version: 2 })).toThrow();
  expect(() => readNativeDPState({ ...emptyNativeDPState(), workshops: { [lesson.id]: createDPWorkshop(lesson) }, drafts: { [`${lesson.id}:${challenge.id}`]: { [field]: 42 } } })).toThrow();
});
