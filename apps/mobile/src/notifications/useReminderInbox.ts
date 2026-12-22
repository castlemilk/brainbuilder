import { useCallback, useEffect, useRef, useState } from "react";
import { collectDueReminder, emptyReminders, type ReminderState } from "@brainbuilder/learning-model";
import { reminderRepository } from "./storage";
import { AppState } from "react-native";
export function useReminderInbox() {
  const [state, setState] = useState(emptyReminders), [notice, setNotice] = useState(""), [ready, setReady] = useState(false);
  const current = useRef(state), live = useRef(true), revision = useRef(0);
  const update = useCallback(async (change: (state: ReminderState) => ReminderState) => {
    const next = change(current.current); if (next === current.current) return true;
    current.current = next; setState(next); const id = ++revision.current;
    try { await reminderRepository.save(next); if (live.current && id === revision.current) setNotice(""); return true; }
    catch { if (live.current && id === revision.current) setNotice("Changes apply for this visit, but reminders could not be saved. Check device storage before closing Brainbuilder. Existing saved data is preserved."); return false; }
  }, []);
  useEffect(() => {
    live.current = true; let loaded = false;
    void reminderRepository.load().then(result => {
      if (!live.current) return;
      current.current = result.state; setState(result.state); setNotice(result.notice); loaded = true; setReady(true);
      void update(s => collectDueReminder(s));
    });
    const check = () => { if (loaded && live.current) void update(s => collectDueReminder(s)); };
    const timer = setInterval(check, 30000);
    const subscription = AppState.addEventListener("change", value => { if (value === "active") check(); });
    return () => { live.current = false; clearInterval(timer); subscription.remove(); };
  }, [update]);
  return { state, notice, ready, update };
}
