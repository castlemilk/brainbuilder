import { createReminderRepository, remindersKey } from "@brainbuilder/learning-model";
export const reminderRepository = createReminderRepository({
  read: async () => localStorage.getItem(remindersKey),
  write: async raw => { localStorage.setItem(remindersKey, raw); }
});
