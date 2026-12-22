jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///documents/", getInfoAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(), moveAsync: jest.fn() }));
import * as FileSystem from "expo-file-system/legacy";
const profile = { name: "Jordan", email: "jordan@example.com", objectiveIds: ["interview"] as const };
const value = () => ({ ...profile, objectiveIds: [...profile.objectiveIds] });
function freshStorage(): typeof import("./storage") { let storage!: typeof import("./storage"); jest.isolateModules(() => { storage = require("./storage"); }); return storage; }
beforeEach(() => { jest.clearAllMocks(); (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: false }); (FileSystem.writeAsStringAsync as jest.Mock).mockResolvedValue(undefined); (FileSystem.moveAsync as jest.Mock).mockResolvedValue(undefined); });
it("restores a complete pending profile if no committed file exists", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async path => ({ exists: path.endsWith(".pending") }));
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(JSON.stringify(profile));
  expect((await freshStorage().loadNativeProfile()).profile).toEqual(profile);
});
it("preserves unreadable data while keeping an edited profile usable in this visit", async () => {
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true }); (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("{broken");
  const store = freshStorage(); expect((await store.loadNativeProfile()).notice).toMatch(/preserved/);
  await expect(store.saveNativeProfile(value())).rejects.toThrow(/preserved/);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  expect((await store.loadNativeProfile()).profile).toEqual(profile);
});
it("writes a separate recoverable profile without reading or altering learning progress", async () => {
  const store = freshStorage(); await store.loadNativeProfile(); await store.saveNativeProfile(value());
  expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith("file:///documents/brainbuilder.learner-session.json.pending", JSON.stringify(profile));
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: "file:///documents/brainbuilder.learner-session.json.pending", to: "file:///documents/brainbuilder.learner-session.json" });
  expect((await store.loadNativeProfile()).profile).toEqual(profile);
});
it("retains edited details and reports a failed write", async () => {
  const store = freshStorage(); await store.loadNativeProfile(); (FileSystem.writeAsStringAsync as jest.Mock).mockRejectedValue(new Error("full"));
  await expect(store.saveNativeProfile(value())).rejects.toThrow("full");
  const visit = await store.loadNativeProfile(); expect(visit.profile).toEqual(profile); expect(visit.notice).toMatch(/could not be saved/);
});
