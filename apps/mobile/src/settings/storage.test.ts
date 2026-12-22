jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
const preferences = { version: 1 as const, motion: "reduced" as const };
const value = () => ({ ...preferences });
function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => { jest.clearAllMocks(); (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: false }); (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined); (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined); });
it("restores a complete pending preferences if no committed file exists", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async path => ({ exists: path.endsWith(".pending") }));
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify(preferences));
  expect((await freshStorage().loadNativePreferences()).preferences).toEqual(preferences);
});
it("preserves unreadable data while keeping an edited preferences usable in this visit", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true }); (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("{broken");
  const store = freshStorage(); expect((await store.loadNativePreferences()).notice).toMatch(/preserved/);
  await expect(store.saveNativePreferences(value())).rejects.toThrow(/preserved/);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect((await store.loadNativePreferences()).preferences).toEqual(preferences);
});
it("writes a separate recoverable preferences without reading or altering learning progress", async () => {
  const store = freshStorage(); await store.loadNativePreferences(); await store.saveNativePreferences(value());
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith("file:///documents/brainbuilder.preferences.v1.json.pending", JSON.stringify(preferences));
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: "file:///documents/brainbuilder.preferences.v1.json.pending", to: "file:///documents/brainbuilder.preferences.v1.json" });
  expect((await store.loadNativePreferences()).preferences).toEqual(preferences);
});
it("retains edited details and reports a failed write", async () => {
  const store = freshStorage(); await store.loadNativePreferences(); (FileSystem.writeAsStringAsync as jest.Mock).mockRejectedValue(new Error("full"));
  await expect(store.saveNativePreferences(value())).rejects.toThrow("full");
  const visit = await store.loadNativePreferences(); expect(visit.preferences).toEqual(preferences); expect(visit.notice).toMatch(/could not be saved/);
});
