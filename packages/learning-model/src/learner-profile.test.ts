import { describe, expect, it } from "vitest";
import { profileValidation, readLearnerProfile, toggleLearnerObjective } from "./learner-profile";
describe("local learner profile", () => {
  it("keeps at least one goal without mutating the previous selection", () => {
    const current = ["algorithms"] as const;
    expect(toggleLearnerObjective([...current], "algorithms")).toEqual(current);
    expect(toggleLearnerObjective([...current], "interview")).toEqual(["algorithms", "interview"]);
    expect(current).toEqual(["algorithms"]);
  });
  it("trims real profile details and keeps international names", () => {
    expect(readLearnerProfile({ name: "  李 Jordan  ", email: " learner@example.com ", objectiveIds: ["interview"] })).toEqual({ name: "李 Jordan", email: "learner@example.com", objectiveIds: ["interview"] });
    expect(profileValidation("李", "learner@example.com")).toBeNull();
  });
  it("rejects incomplete and malformed saved data instead of silently changing its meaning", () => {
    for (const objectiveIds of [[], ["unknown"], ["interview", "interview"], null]) expect(() => readLearnerProfile({ name: "Jordan", email: "jordan@example.com", objectiveIds })).toThrow();
    expect(profileValidation("Jordan", "invalid")?.field).toBe("email");
    expect(profileValidation(" ", "jordan@example.com")?.field).toBe("name");
    expect(() => readLearnerProfile({ name: 12, email: "jordan@example.com", objectiveIds: ["algorithms"] })).toThrow();
  });
});
