export const remindersKey = "brainbuilder.reminders.v1";
export const reminderDelivery = "Reminders appear when Brainbuilder is open or next opened. Push notifications are not available yet.";
export const reminderDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export type ReminderSchedule = { enabled: boolean; days: number[]; time: string; since: number };
export type LearningReminder = { id: string; due: number; read: boolean };
export type ReminderState = { version: 1; schedule: ReminderSchedule; lastIssuedAt: number; items: LearningReminder[] };
export const emptyReminders = (): ReminderState => ({ version: 1, schedule: { enabled: false, days: [1,2,3,4,5], time: "18:00", since: 0 }, lastIssuedAt: 0, items: [] });
export function validReminderSchedule(s: ReminderSchedule) {
  return typeof s.enabled === "boolean" && Array.isArray(s.days) && s.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6) && new Set(s.days).size === s.days.length && (!s.enabled || s.days.length > 0) && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) && Number.isFinite(s.since) && s.since >= 0;
}
export function readReminders(value: unknown): ReminderState {
  if (value === null) return emptyReminders();
  const v = value as ReminderState;
  if (!v || v.version !== 1 || !v.schedule || !validReminderSchedule(v.schedule) || !Number.isFinite(v.lastIssuedAt) || v.lastIssuedAt < 0 || !Array.isArray(v.items) || v.items.length > 30 || v.items.some(i => !i || typeof i.id !== "string" || !Number.isFinite(i.due) || i.due < 0 || typeof i.read !== "boolean") || new Set(v.items.map(i => i.id)).size !== v.items.length) throw new Error("Invalid reminders");
  return { version: 1, schedule: { ...v.schedule, days: [...v.schedule.days] }, lastIssuedAt: v.lastIssuedAt, items: v.items.map(i => ({ id: i.id, due: i.due, read: i.read })) };
}
function occurrence(schedule: ReminderSchedule, now: number, offset: number) {
  const date = new Date(now), [hour, minute] = schedule.time.split(":").map(Number);
  date.setDate(date.getDate() + offset); date.setHours(hour, minute, 0, 0);
  return schedule.days.includes(date.getDay()) ? date.getTime() : null;
}
export function nextReminder(schedule: ReminderSchedule, now = Date.now()): number | null {
  if (!schedule.enabled || !validReminderSchedule(schedule)) return null;
  for (let day = 0; day <= 7; day++) { const due = occurrence(schedule, now, day); if (due !== null && due > now && due >= schedule.since) return due; }
  return null;
}
export function collectDueReminder(state: ReminderState, now = Date.now()): ReminderState {
  if (!state.schedule.enabled) return state;
  // A return after several missed days produces only the latest reminder, never a backlog.
  for (let day = 0; day >= -7; day--) {
    const due = occurrence(state.schedule, now, day);
    if (due !== null && due <= now && due >= state.schedule.since && due > state.lastIssuedAt) {
      return { ...state, lastIssuedAt: due, items: [{ id: `learning-${due}`, due, read: false }, ...state.items].slice(0,30) };
    }
  }
  return state;
}
export function reminderDate(time: number): string { return new Date(time).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
export function createReminderRepository(adapter: { read: () => Promise<string | null>; write: (raw: string) => Promise<void> }) {
  let blocked = false;
  let writes = Promise.resolve();
  let latest: { state: ReminderState; notice: string } | undefined;
  let loading: Promise<{ state: ReminderState; notice: string }> | undefined;
  return {
    async load() {
      if (latest) return latest;
      if (loading) return loading;
      loading = (async () => {
        try { return latest = { state: readReminders(JSON.parse(await adapter.read() ?? "null")), notice: "" }; }
        catch { blocked = true; return latest = { state: emptyReminders(), notice: "Saved reminders could not be read. Existing data is preserved; changes stay in this visit." }; }
      })();
      return loading;
    },
    async save(state: ReminderState) {
      const raw = JSON.stringify(readReminders(state));
      latest = { state, notice: latest?.notice ?? "" };
      const write = writes.catch(() => {}).then(async () => { if (blocked) throw new Error("Preserve unreadable data"); await adapter.write(raw); });
      writes = write;
      try { await write; if (latest.state === state) latest = { state, notice: "" }; }
      catch (error) { if (latest.state === state) latest = { state, notice: "Changes apply for this visit, but reminders could not be saved. Check device storage before closing Brainbuilder. Existing saved data is preserved." }; throw error; }
    }
  };
}
