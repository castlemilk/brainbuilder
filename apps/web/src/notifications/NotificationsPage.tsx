import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Bell } from "../design/icons/glyphs";
import {
  nextReminder, reminderDate, reminderDays, reminderDelivery, screenStates,
  validReminderSchedule, type ReminderSchedule,
} from "@brainbuilder/learning-model";
import { Button, ChoiceGroup, PageHeader, TextField } from "../design/components";
import { AccountPage, SaveActions, SettingsRow } from "../settings/AccountLayout";
import { ScreenState, StateNotice } from "../states/ScreenState";
import { useReminderInbox } from "./useReminderInbox";
import "./notifications.css";

const filters = [{ value: "all", label: "All" }, { value: "unread", label: "Unread" }] as const;
const week = [1, 2, 3, 4, 5, 6, 0];

export function NotificationsPage({ reminders, onNavigate }: {
  reminders: boolean;
  onNavigate: (path: string) => void;
}) {
  const inbox = useReminderInbox();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const { schedule } = inbox.state;
  const unread = filter === "unread";
  const items = inbox.state.items.filter(item => !unread || !item.read);
  const list = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<number | null>(null);

  useLayoutEffect(() => {
    const index = returnFocus.current;
    if (index === null) return;
    returnFocus.current = null;
    const rows = list.current?.querySelectorAll("li");
    const target = rows?.[index] ?? rows?.[index - 1] ?? document.getElementById("inbox-title");
    target?.focus();
  }, [inbox.state.items]);

  function markRead(id: string) {
    void inbox.update(state => ({
      ...state,
      items: state.items.map(item => item.id === id ? { ...item, read: true } : item),
    }));
  }

  function dismiss(id: string) {
    void inbox.update(state => ({ ...state, items: state.items.filter(item => item.id !== id) }));
  }

  return (
    <AccountPage className="notifications-page" href={reminders ? "/notifications" : "/settings"}
      back={reminders ? "Notifications" : "Settings"} onNavigate={onNavigate}>
      {!inbox.ready ? (
        <ScreenState kind="loading" headingLevel={1} {...screenStates.remindersLoading} />
      ) : reminders ? (
        <ReminderEditor schedule={schedule} notice={inbox.notice}
          onSave={next => inbox.update(state => ({ ...state, schedule: next }))}
          onCancel={() => onNavigate("/notifications")} />
      ) : <>
        <header><h1 id="inbox-title" tabIndex={-1}>Inbox</h1></header>
        {inbox.notice && <StateNotice title="On this device" error>{inbox.notice}</StateNotice>}
        {inbox.state.items.length > 0 && (
          <div className="account-filters">
            <ChoiceGroup label="Inbox filter" choices={filters} value={filter} onChange={setFilter} />
            <p role="status">{items.length} {items.length === 1 ? "reminder" : "reminders"}{unread && " unread"}</p>
          </div>
        )}
        {items.length ? (
          <ul className="account-list notification-list" ref={list}>
            {items.map((item, index) => (
              <li key={item.id} tabIndex={-1} aria-label={reminderDate(item.due)}>
                <div className="notification-meta">
                  {index === 0 && <h2>Learning reminder</h2>}
                  <span>{reminderDate(item.due)}</span>
                  <small>{item.read ? "Read" : "Unread"}</small>
                </div>
                <div className="account-actions">
                  {index === 0 && (
                    <Button onClick={() => { if (!item.read) markRead(item.id); onNavigate("/learn"); }}>Start a session</Button>
                  )}
                  {!item.read && <Button variant="quiet" onClick={() => { returnFocus.current = index; markRead(item.id); }}>Mark as read</Button>}
                  <Button variant="quiet" onClick={() => { returnFocus.current = index; dismiss(item.id); }}>Dismiss</Button>
                </div>
              </li>
            ))}
          </ul>
        ) : unread && inbox.state.items.length ? (
          <ScreenState kind="empty" title="All caught up" description="There are no unread reminders."
            action={{ label: "Show all reminders", onAction: () => setFilter("all") }} />
        ) : (
          <ScreenState kind="empty" title="No reminders yet"
            description={schedule.enabled
              ? "Your next reminder will appear here when you open Brainbuilder."
              : "Choose the days and time for your reminders."} />
        )}
        <SettingsRow title="Reminders" icon={Bell} href="/settings/reminders" onNavigate={onNavigate}
          detail={schedule.enabled ? `On · ${schedule.time} local time` : "Off"} />
      </>}
    </AccountPage>
  );
}

// Phone number pads often omit the colon. Accept HHMM as well as HH:MM.
function formatTime(value: string) {
  return value.trim().replace(/^(\d{2})(\d{2})$/, "$1:$2");
}

function ReminderEditor({ schedule, notice, onSave, onCancel }: {
  schedule: ReminderSchedule;
  notice: string;
  onSave: (schedule: ReminderSchedule) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(schedule);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const firstDay = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLInputElement>(null);
  const next = nextReminder(schedule);
  const dirty = draft.enabled !== schedule.enabled || draft.time !== schedule.time ||
    week.some(day => draft.days.includes(day) !== schedule.days.includes(day));
  const missingDays = draft.enabled && draft.days.length === 0;
  const candidate = { ...draft, time: formatTime(draft.time) };
  const invalidTime = !validReminderSchedule({ ...candidate, enabled: false });

  function change(patch: Partial<ReminderSchedule>) {
    setDraft(previous => ({ ...previous, ...patch }));
    setSaved(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (!validReminderSchedule(candidate)) {
      (missingDays ? firstDay : time).current?.focus();
      return;
    }
    setSaving(true);
    setDraft(candidate);
    try { setSaved(await onSave({ ...candidate, since: Date.now() })); }
    finally { setSaving(false); }
  }

  return <>
    <PageHeader title="Reminders" />
    <form className="account-form" onSubmit={submit} noValidate>
      <label className="account-option">
        <input type="checkbox" role="switch" aria-label="In-app reminders" checked={draft.enabled} disabled={saving}
          onChange={event => {
            const enabled = event.currentTarget.checked;
            // An invalid draft must never prevent switching reminders off.
            change({ enabled, time: !enabled && invalidTime ? schedule.time : candidate.time });
          }} />
        <span><strong>In-app reminders</strong><small>{reminderDelivery}</small></span>
      </label>
      <fieldset hidden={!draft.enabled} disabled={saving || !draft.enabled} className="reminder-days"
        aria-invalid={attempted && missingDays} aria-describedby={attempted && missingDays ? "reminder-days-error" : undefined}>
        <legend>Days</legend>
        {week.map((day, index) => (
          <label key={day}>
            <input type="checkbox" ref={index === 0 ? firstDay : undefined} checked={draft.days.includes(day)}
              onChange={() => change({ days: draft.days.includes(day)
                ? draft.days.filter(d => d !== day)
                : [...draft.days, day].sort() })} />
            {reminderDays[day]}
          </label>
        ))}
        {attempted && missingDays && (
          <div id="reminder-days-error"><StateNotice error>Choose at least one day.</StateNotice></div>
        )}
      </fieldset>
      <div className="reminder-time" hidden={!draft.enabled}>
        <TextField label="Reminder time" inputRef={time} type="text" inputMode="numeric"
          aria-invalid={attempted && invalidTime} aria-describedby={attempted && invalidTime ? "reminder-time-error" : undefined}
          value={draft.time} disabled={saving || !draft.enabled} onChange={event => change({ time: event.target.value })}
          onBlur={() => { if (!invalidTime && candidate.time !== draft.time) change({ time: candidate.time }); }}
          description="Local time in 24-hour format, e.g. 18:00." />
        {attempted && invalidTime && (
          <div id="reminder-time-error"><StateNotice error>Enter a time from 00:00 to 23:59.</StateNotice></div>
        )}
      </div>
      {!dirty && next && <p>Next reminder · {reminderDate(next)}</p>}
      <SaveActions disabled={!dirty && !notice} saving={saving} onCancel={onCancel} />
      {notice ? <StateNotice title="Changes for this visit" error>{notice}</StateNotice> :
        saved && !dirty && <StateNotice>Reminders saved on this device.</StateNotice>}
    </form>
  </>;
}
