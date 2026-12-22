import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultLearningPreferences, learningPreferencesKey, readLearningPreferences, type LearningPreferences } from "@brainbuilder/learning-model";

const PreferencesContext = createContext({ preferences: defaultLearningPreferences(), notice: "", ready: true, save: async (_: LearningPreferences) => false });
function load() {
  try { return { preferences: readLearningPreferences(JSON.parse(localStorage.getItem(learningPreferencesKey) ?? "null")), blocked: false, notice: "" }; }
  catch { return { preferences: defaultLearningPreferences(), blocked: true, notice: "Saved preferences could not be read. Existing data is preserved; changes stay in this visit." }; }
}
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [preferences, setPreferences] = useState(initial.preferences), [notice, setNotice] = useState(initial.notice);
  useEffect(() => { document.documentElement.dataset.bbReducedMotion = String(preferences.motion === "reduced"); return () => { delete document.documentElement.dataset.bbReducedMotion; }; }, [preferences.motion]);
  async function save(next: LearningPreferences) {
    const valid = readLearningPreferences(next); setPreferences(valid);
    try { if (initial.blocked) throw new Error("Preserve unreadable data"); localStorage.setItem(learningPreferencesKey, JSON.stringify(valid)); setNotice(""); return true; }
    catch { setNotice("Preferences apply for this visit, but could not be saved. Check browser storage before closing this page. Existing saved data is preserved."); return false; }
  }
  return <PreferencesContext.Provider value={{ preferences, notice, ready: true, save }}>{children}</PreferencesContext.Provider>;
}
export const usePreferences = () => useContext(PreferencesContext);
