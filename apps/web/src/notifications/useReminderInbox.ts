import { useCallback, useEffect, useRef, useState } from "react";
import { collectDueReminder, emptyReminders, type ReminderState } from "@brainbuilder/learning-model";
import { reminderRepository } from "./storage";

export function useReminderInbox() {
  const [state, setState] = useState(emptyReminders);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const current = useRef(state);
  const revision = useRef(0);

  const update = useCallback(async (change: (state: ReminderState) => ReminderState) => {
    const next = change(current.current);
    if (next === current.current) return true;
    current.current = next;
    setState(next);
    const id = ++revision.current;
    try {
      await reminderRepository.save(next);
      if (id === revision.current) setNotice("");
      return true;
    } catch {
      if (id === revision.current) {
        setNotice("Changes apply for this visit, but reminders could not be saved. Check device storage before closing Brainbuilder. Existing saved data is preserved.");
      }
      return false;
    }
  }, []);

  useEffect(() => {
    // Each mount owns its pending load. A shared "live" flag would accept a
    // stale response after React's development remount and issue a reminder twice.
    let active = true;
    let loaded = false;
    const check = () => {
      if (loaded && active) void update(s => collectDueReminder(s));
    };
    void reminderRepository.load().then(result => {
      if (!active) return;
      current.current = result.state;
      setState(result.state);
      setNotice(result.notice);
      loaded = true;
      setReady(true);
      check();
    });
    const timer = setInterval(check, 30_000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      revision.current++;
      clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [update]);

  return { state, notice, ready, update };
}
