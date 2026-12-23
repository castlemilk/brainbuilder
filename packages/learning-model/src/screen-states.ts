export const screenStates = {
  savedEmpty: { title: "Nothing saved yet.", description: "Save an idea during a session and find it here." },
  progressEmpty: { title: "Your first session starts the story.", description: "Finish a session to see your practice and review dates here." },
  browseEmpty: { title: "No results found", description: "There’s nothing on that yet. Try another word, or look through what’s here." },
  helpEmpty: { title: "No articles found", description: "Try a different search or show all help." },
  recordsLoading: { title: "Loading your learning…", description: "Reading saved ideas and practice records from this device." },
  remindersLoading: { title: "Loading reminders…", description: "Reading your schedule and inbox from this device." },
  preferencesLoading: { title: "Loading preferences…", description: "Reading your choices from this device." },
  profileLoading: { title: "Loading your profile…", description: "Reading your details and learning goals from this device." },
  recordsUnavailable: { title: "Learning unavailable", description: "Some saved learning could not be read. Built-in lessons are still available. Open Help for next steps." },
  screenError: { title: "Try again", description: "This screen could not open. Reopening it does not clear saved learning. Unsaved changes may be lost." },
} as const;
