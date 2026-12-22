import { beforeEach, expect, it, vi } from "vitest";
import { learnerProfileKey, loadWebProfile, saveWebProfile } from "./storage";
const profile = { name: "Jordan", email: "jordan@example.com", objectiveIds: ["interview"] as const };
beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
it("loads an existing profile from the incumbent session key", () => {
  localStorage.setItem(learnerProfileKey, JSON.stringify(profile)); expect(loadWebProfile().profile).toEqual(profile);
});
it("preserves invalid profile data and blocks a silent overwrite", () => {
  localStorage.setItem(learnerProfileKey, "{broken"); const data = loadWebProfile();
  expect(data.blocked).toBe(true); expect(data.notice).toMatch(/preserved/);
  expect(() => saveWebProfile({ ...profile, objectiveIds: ["interview"] }, data.blocked)).toThrow(/preserved/);
  expect(localStorage.getItem(learnerProfileKey)).toBe("{broken");
});
it("reports unavailable storage to the caller", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
  expect(() => saveWebProfile({ ...profile, objectiveIds: ["interview"] })).toThrow("full");
});
