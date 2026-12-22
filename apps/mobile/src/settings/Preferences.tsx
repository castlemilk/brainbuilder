import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo } from "react-native";
import { defaultLearningPreferences, motionIsReduced, type LearningPreferences } from "@brainbuilder/learning-model";
import { loadNativePreferences, saveNativePreferences } from "./storage";
const PreferencesContext = createContext({ preferences: defaultLearningPreferences(), notice: "", ready: true, save: async (_: LearningPreferences) => false });
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultLearningPreferences), [notice, setNotice] = useState(""), [ready, setReady] = useState(false);
  useEffect(() => { let live = true; void loadNativePreferences().then(result => { if (live) { setPreferences(result.preferences); setNotice(result.notice); setReady(true); } }); return () => { live = false; }; }, []);
  async function save(next: LearningPreferences) {
    setPreferences(next);
    try { await saveNativePreferences(next); setNotice(""); return true; }
    catch { setNotice("Preferences apply for this visit, but could not be saved. Check device storage before closing the app. Existing saved data is preserved."); return false; }
  }
  return <PreferencesContext.Provider value={{ preferences, notice, ready, save }}>{children}</PreferencesContext.Provider>;
}
export const usePreferences = () => useContext(PreferencesContext);
export function useReducedMotion() {
  const { preferences, ready } = usePreferences();
  const [deviceReduced, setDeviceReduced] = useState(true);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (live) setDeviceReduced(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setDeviceReduced);
    return () => { live = false; subscription.remove(); };
  }, []);
  return !ready || motionIsReduced(preferences, deviceReduced);
}
