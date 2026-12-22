import { restoreDPWorkshop, type DPLesson, type DPWorkshopState } from "@brainbuilder/courseware";

export const dpStorageKey = (lessonId: string) => `brainbuilder.dp.workshops.v1:${lessonId}`;
export interface SavedDPWorkshop {
  workshop: DPWorkshopState;
  traceIndex: number;
  drafts: Record<string, Record<string, string>>;
}

export function readDPWorkshop(lesson: DPLesson): SavedDPWorkshop {
  let raw: unknown;
  try { raw = JSON.parse(localStorage.getItem(dpStorageKey(lesson.id)) ?? "null"); } catch { raw = null; }
  const saved = raw && typeof raw === "object" ? raw as Partial<SavedDPWorkshop> : {};
  const workshop = restoreDPWorkshop(lesson, saved.workshop);
  const sameRevision = saved.workshop?.revision === lesson.revision;
  const traceIndex = sameRevision && typeof saved.traceIndex === "number" && Number.isInteger(saved.traceIndex)
    ? Math.max(0, Math.min(lesson.trace.length - 1, saved.traceIndex)) : 0;
  const drafts: SavedDPWorkshop["drafts"] = {};
  if (sameRevision && saved.drafts && typeof saved.drafts === "object") {
    for (const challenge of lesson.challenges) {
      const draft = saved.drafts[challenge.id];
      if (draft && typeof draft === "object") drafts[challenge.id] = Object.fromEntries(Object.entries(draft).filter(([, value]) => typeof value === "string").map(([key, value]) => [key, value.slice(0, 100)]));
    }
  }
  return { workshop, traceIndex, drafts };
}

export function saveDPWorkshop(lesson: DPLesson, saved: SavedDPWorkshop): boolean {
  try { localStorage.setItem(dpStorageKey(lesson.id), JSON.stringify(saved)); return true; } catch { return false; }
}
