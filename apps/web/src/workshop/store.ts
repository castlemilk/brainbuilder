import { useEffect, useState } from "react";
import { readWorkshop, recordStudyDay, workshopIsReadable, workshopStorageKey, type Workshop } from "@brainbuilder/learning-model";
import { getProgress, learningChanged, loadValue, preserveUnreadable, saveValue } from "../adaptive/store";
import { adaptiveStorageKey } from "@brainbuilder/learning-model";

export function getWorkshop(): Workshop {
  const value = loadValue(workshopStorageKey);
  if (value != null && !workshopIsReadable(value)) preserveUnreadable(workshopStorageKey);
  return readWorkshop(value);
}
/** Always works from what's saved now, so two tabs can't undo each other. */
export function changeWorkshop(change: (workshop: Workshop) => Workshop) {
  const before = getWorkshop();
  const after = change(before);
  return after === before || saveValue(workshopStorageKey, after);
}
/** Building or retuning a machine is a day's practice like any other. */
export const countToday = () => saveValue(adaptiveStorageKey, recordStudyDay(getProgress()));

export function useWorkshop() {
  const [workshop, setWorkshop] = useState(getWorkshop);
  useEffect(() => {
    const sync = () => setWorkshop(getWorkshop());
    window.addEventListener(learningChanged, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(learningChanged, sync); window.removeEventListener("storage", sync); };
  }, []);
  return workshop;
}
