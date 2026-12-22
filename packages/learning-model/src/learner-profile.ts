export const learnerObjectives = [
  { id: "algorithms", label: "Algorithms and Data Structures", description: "Build visual intuition for complexity, data structures, and algorithm traces." },
  { id: "interview", label: "Interview prep", description: "Practice choosing approaches, explaining tradeoffs, and checking edge cases." },
  { id: "daily-habit", label: "Daily micro habit", description: "Use short lessons, audio, and checks while commuting or between tasks." },
] as const;

export type LearnerObjectiveId = (typeof learnerObjectives)[number]["id"];
export type LearnerProfile = { name: string; email: string; objectiveIds: LearnerObjectiveId[] };

export function profileValidation(name: string, email: string): { field: "name" | "email"; message: string } | null {
  if (!name.trim() || name.trim().length > 80) return { field: "name", message: "Enter your name, using up to 80 characters." };
  if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return { field: "email", message: "Enter a valid email address, such as learner@example.com." };
  return null;
}

export function toggleLearnerObjective(current: LearnerObjectiveId[], id: LearnerObjectiveId): LearnerObjectiveId[] {
  return current.includes(id) ? current.length === 1 ? current : current.filter(value => value !== id) : [...current, id];
}

export function readLearnerProfile(value: unknown): LearnerProfile {
  if (!value || typeof value !== "object") throw new Error("Invalid profile");
  const p = value as Record<string, unknown>;
  if (typeof p.name !== "string" || typeof p.email !== "string" || profileValidation(p.name, p.email) || !Array.isArray(p.objectiveIds)) throw new Error("Invalid profile");
  const ids = p.objectiveIds.filter((id): id is LearnerObjectiveId => learnerObjectives.some(objective => objective.id === id));
  if (!ids.length || ids.length !== p.objectiveIds.length || new Set(ids).size !== ids.length) throw new Error("Invalid profile objectives");
  return { name: p.name.trim(), email: p.email.trim(), objectiveIds: ids };
}
