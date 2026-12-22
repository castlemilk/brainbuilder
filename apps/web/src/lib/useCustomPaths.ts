import { useEffect, useMemo, useRef, useState } from "react";
import type { LearningHome } from "@brainbuilder/learning-model";
import { isLessonMode } from "./lesson-modes";
import {
  createPathRecord,
  customPathForBite,
  type CustomLearningDraft,
  type CustomPathRecord,
  withCustomPaths,
} from "./custom-learning";

export const customPathsKey = "brainbuilder.custom-paths.v1";
type Snapshot = { paths: CustomPathRecord[]; notice: string };

function validRecord(item: CustomPathRecord) {
  return (
    item &&
    typeof item.id === "string" &&
    /^custom-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id) &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    item.title.length <= 120 &&
    ["book", "topic", "skill"].includes(item.kind) &&
    isLessonMode(item.mode) &&
    Array.isArray(item.completed) &&
    item.completed.every((id) => typeof id === "string" && id.startsWith(item.id + "-"))
  );
}

function readPaths(): Snapshot {
  try {
    const raw = localStorage.getItem(customPathsKey);
    if (raw === null) return { paths: [], notice: "" };
    const paths: unknown = JSON.parse(raw);
    if (
      !Array.isArray(paths) ||
      !paths.every(validRecord) ||
      new Set(paths.map((item) => item.id)).size !== paths.length
    ) {
      throw new Error("Unrecognised path data");
    }
    return { paths, notice: "" };
  } catch {
    return {
      paths: [],
      notice:
        "Saved paths couldn’t be read. Existing data is preserved. Changes to paths will last for this visit.",
    };
  }
}

/** Store the learner’s explicit path choices and completed IDs. All exercises are derived locally. */
export function useCustomPaths(catalogue: LearningHome) {
  const [snapshot, setSnapshot] = useState(readPaths);
  const latest = useRef(snapshot);
  const home = useMemo(() => withCustomPaths(catalogue, snapshot.paths), [catalogue, snapshot.paths]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if ((event.key === customPathsKey || event.key === null) && !latest.current.notice) {
        latest.current = readPaths();
        setSnapshot(latest.current);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function update(change: (paths: CustomPathRecord[]) => CustomPathRecord[]) {
    const current = latest.current.notice ? latest.current : readPaths();
    const paths = change(current.notice ? latest.current.paths : current.paths);
    let notice = current.notice;
    if (!notice) {
      try {
        localStorage.setItem(customPathsKey, JSON.stringify(paths));
      } catch {
        notice = "This browser couldn’t save your paths. Changes will last for this visit.";
      }
    }
    latest.current = { paths, notice };
    setSnapshot(latest.current);
    return paths;
  }

  function create(draft: CustomLearningDraft) {
    const [path] = update((paths) => {
      const record = createPathRecord(draft, paths);
      return [record, ...paths.filter((item) => item.id !== record.id)];
    });
    return path.id;
  }

  function complete(biteId: string) {
    const path = customPathForBite(home, biteId);
    if (!path) return false;
    let first = false;
    update((paths) =>
      paths.map((record) => {
        if (record.id !== path.id || record.completed.includes(biteId)) return record;
        first = true;
        return { ...record, completed: [...record.completed, biteId] };
      }),
    );
    return first;
  }

  return { home, create, complete, notice: snapshot.notice };
}
