jest.mock("expo-file-system/legacy", () => ({
  documentDirectory: "file:///documents/",
  getInfoAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  moveAsync: jest.fn(),
}));
import * as FileSystem from "expo-file-system/legacy";
import { emptyFeedProfile, feedProfileKey } from "@brainbuilder/learning-model";
function freshStorage(): typeof import("./feed-storage") {
  let storage!: typeof import("./feed-storage");
  jest.isolateModules(() => {
    storage = require("./feed-storage");
  });
  return storage;
}
beforeEach(() => {
  jest.clearAllMocks();
});
it("loads saved interests and writes to a separate preference file", async () => {
  const storage = freshStorage();
  const profile = {
    ...emptyFeedProfile(),
    configured: true,
    interests: ["subject:Science"],
  };
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(
    JSON.stringify(profile),
  );
  expect(await storage.loadNativeFeed()).toEqual(profile);
  await storage.saveNativeFeed(profile);
  expect(FileSystem.moveAsync).toHaveBeenCalledWith({
    from: `file:///documents/${feedProfileKey}.json.pending`,
    to: `file:///documents/${feedProfileKey}.json`,
  });
});
it("preserves unreadable preferences and keeps this visit usable", async () => {
  const storage = freshStorage();
  (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true });
  (FileSystem.readAsStringAsync as jest.Mock).mockRejectedValue(
    new Error("Unavailable"),
  );
  const profile = await storage.loadNativeFeed();
  expect(profile).toEqual(emptyFeedProfile());
  const next = { ...profile, configured: true };
  await expect(storage.saveNativeFeed(next)).rejects.toThrow("preserved");
  expect(await storage.loadNativeFeed()).toEqual(next);
  expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
});
it("recovers pending preferences when a previous replacement was interrupted", async () => {
  const storage = freshStorage();
  const profile = {
    ...emptyFeedProfile(),
    configured: true,
    interests: ["subject:Science"],
  };
  (FileSystem.getInfoAsync as jest.Mock).mockImplementation(
    async (path: string) => ({ exists: path.endsWith(".pending") }),
  );
  (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(
    JSON.stringify(profile),
  );
  expect(await storage.loadNativeFeed()).toEqual(profile);
  expect(FileSystem.readAsStringAsync).toHaveBeenCalledWith(
    `file:///documents/${feedProfileKey}.json.pending`,
  );
});
