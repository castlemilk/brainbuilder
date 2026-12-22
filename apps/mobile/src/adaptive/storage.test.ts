jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
import { emptyAdaptiveState, microLessons } from "@brainbuilder/learning-model";
function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => { jest.clearAllMocks(); });
it("keeps the latest snapshot available while writes finish", async () => {
  const storage = freshStorage(); const data = { state: { ...emptyAdaptiveState(), xp: 30 }, custom: [] };
  (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined); (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined);
  const pending = storage.saveNativeLearning(data);
  expect((await storage.loadNativeLearning()).state.xp).toBe(30); await pending;
  expect(FileSystem.moveAsync).toHaveBeenCalled();
});
it("preserves readable progress and does not overwrite a corrupt material file", async () => {
  const storage = freshStorage();
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify({ state: { ...emptyAdaptiveState(), xp: 90 }, custom: [{ broken: true }] }));
  const data = await storage.loadNativeLearning(); expect(data.state.xp).toBe(90); expect(data.recoveryNotice).toBeTruthy();
  await expect(storage.saveNativeLearning({ ...data, state: { ...data.state, xp: 100 } })).rejects.toThrow();
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled(); expect((await storage.loadNativeLearning()).state.xp).toBe(100);
});
it("loads and saves bookmarks and course completion without changing practice", async () => {
  const storage = freshStorage();
  const data = { state: emptyAdaptiveState(), custom: [], savedLessonIds: [microLessons[0].id], courseProgress: { started: true, completedLessonIds: ["big-o-as-shape"] } };
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify(data));
  expect(await storage.loadNativeLearning()).toEqual(data);
  await storage.saveNativeLearning({ ...data, savedLessonIds: [] });
  const written = JSON.parse((FileSystem.writeAsStringAsync as jest.Mock).mock.calls[0][1]);
  expect(written.courseProgress.completedLessonIds).toEqual(["big-o-as-shape"]);
  expect(written.savedLessonIds).toEqual([]);
  expect(written.state.concepts).toEqual({});
});
it("preserves schema-invalid activity instead of silently awarding zero milestones",async()=>{const storage=freshStorage();(FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({exists:true});(FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify({state:{...emptyAdaptiveState(),completedSessions:"broken"},custom:[]}));const data=await storage.loadNativeLearning();expect(data.recoveryNotice).toBeTruthy();await expect(storage.saveNativeLearning(data)).rejects.toThrow();expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();});
