import { countToday } from "../workshop/store";
import { dpWorkshopComplete, restoreDPWorkshop, type DPLesson, type DPWorkshopState } from "@brainbuilder/courseware";

export const dpStorageKey = (lessonId: string) => `brainbuilder.dp.workshops.v1:${lessonId}`;
export interface SavedDPWorkshop {
  workshop: DPWorkshopState;
  traceIndex: number;
  drafts: Record<string, Record<string, string>>;
  /** When it was last worked on, and when it was first finished. Older saves have neither. */
  at?: number;
  doneAt?: number;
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
  const time = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined);
  return { workshop, traceIndex, drafts, at: time(saved.at), doneAt: time(saved.doneAt) };
}

export function saveDPWorkshop(lesson: DPLesson, saved: SavedDPWorkshop, now = Date.now()): boolean {
  const before = readDPWorkshop(lesson), finished = !dpWorkshopComplete(lesson, before.workshop) && dpWorkshopComplete(lesson, saved.workshop);
  const same = JSON.stringify([before.workshop, before.traceIndex, before.drafts]) === JSON.stringify([saved.workshop, saved.traceIndex, saved.drafts]);
  // Opening one to look at it doesn't make it the last thing you worked on.
  try { localStorage.setItem(dpStorageKey(lesson.id), JSON.stringify({ ...saved, at: same ? before.at : now, doneAt: before.doneAt ?? (finished ? now : undefined) })); } catch { return false; }
  if (finished) countToday();
  return true;
}
