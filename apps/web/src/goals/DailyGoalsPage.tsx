import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Circle } from "../design/icons/glyphs";
import { Button } from "../design/components";
import {
  RecordAction,
  RecordLink,
  RecordPage,
  RecordDetails,
  RecordUnavailable,
  useRecordTime,
} from "../records/RecordPage";
import {
  dailyGoalCopy as copy,
  dailyGoalOptions,
  dailyGoalSnapshot,
  learningDayLabel,
  type DailyGoal,
  type GoalsView,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { usePreferences } from "../settings/Preferences";
import { ScreenState, StateNotice } from "../states/ScreenState";
import "./goals.css";

export function DailyGoalsPage({
  view = "today",
  onNavigate,
}: {
  view?: GoalsView;
  onNavigate: (path: string) => void;
}) {
  const { state, unavailable } = useLearningStore(),
    { preferences, ready, notice, save } = usePreferences();
  const now = useRecordTime();
  const [draft, setDraft] = useState<DailyGoal>(preferences.dailyGoal ?? 1);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const snapshot = dailyGoalSnapshot(state, preferences.dailyGoal ?? 1, now);
  useEffect(() => {
    setDraft(preferences.dailyGoal ?? 1);
  }, [view, preferences.dailyGoal]);
  async function saveGoal() {
    if (saving) return;
    setSaving(true);
    const persisted = await save({ ...preferences, dailyGoal: draft });
    setMessage(persisted ? "Daily goal saved." : "Daily goal applies for this visit.");
    setSaving(false);
    onNavigate("/goals");
  }
  const action = <RecordAction href="/" label="Go to the bench" onNavigate={onNavigate} />;
  return (
    <RecordPage
      className="daily-goals-page"
      onNavigate={onNavigate}
      viewKey={view}
      back={view === "today" ? undefined : { href: "/goals", label: "Back to daily goals" }}
      title={view === "edit" ? "Choose a goal" : view === "streak" ? "Learning streak" : "Daily goals"}
    >
      {!ready ? (
        <ScreenState
          kind="loading"
          title="Loading daily goals…"
          description="Reading preferences from this device."
        />
      ) : view === "edit" ? (
        <>
          <fieldset className="daily-goal-options">
            <legend>Daily practice target</legend>
            {dailyGoalOptions.map((target) => (
              <label key={target}>
                <input
                  type="radio"
                  name="daily-goal"
                  value={target}
                  checked={draft === target}
                  onChange={() => setDraft(target)}
                />
                <span>
                  {target} {target === 1 ? "practice" : "practices"}
                </span>
              </label>
            ))}
          </fieldset>
          <p>{copy.change}</p>
          <Button loading={saving} onClick={() => void saveGoal()}>
            Save goal
          </Button>
        </>
      ) : unavailable.progress ? (
        <RecordUnavailable title="Practice records unavailable" onNavigate={onNavigate} />
      ) : view === "streak" ? (
        <>
          <h2>{snapshot.streakLabel}</h2>
          <p>{snapshot.encouragement}</p>
          <section className="bb-section">
            <h2>Last seven days</h2>
            <ul className="learning-week" aria-label="Last seven learning days">
              {snapshot.week.map((day) => (
                <li key={day.date}>
                  <span>
                    {learningDayLabel(day.date)}
                    {day.today ? " · Today" : ""}
                  </span>
                  <span className={day.practiced ? "day-practiced" : ""}>
                    {day.practiced ? (
                      <CheckCircle2 size={20} aria-hidden="true" />
                    ) : (
                      <Circle size={20} aria-hidden="true" />
                    )}
                    {day.practiced ? "Practiced" : "No practice"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <p className="daily-goal-record">
            Longest recorded streak: {snapshot.longest} {snapshot.longest === 1 ? "day" : "days"}
          </p>
          {action}
          <RecordDetails label="How streaks work">
            <p>{copy.streak}</p>
            <p>{copy.history}</p>
          </RecordDetails>
        </>
      ) : (
        <>
          <section className="record-panel daily-goal-today">
            <h2>Today</h2>
            <p className="daily-goal-record">{snapshot.countLabel}</p>
            <progress
              className="record-meter"
              max={snapshot.target}
              value={snapshot.progress}
              aria-label="Today’s daily goal"
            />
            {snapshot.reached && <p className="daily-goal-status">Daily goal reached</p>}
            {!snapshot.exact && <p>{copy.legacy}</p>}
            {action}
          </section>
          <RecordLink className="record-row daily-goal-row" href="/goals/edit" onNavigate={onNavigate}>
            <span className="record-row-copy">
              <strong>Change goal</strong>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </RecordLink>
          <RecordLink className="record-row daily-goal-row" href="/goals/streak" onNavigate={onNavigate}>
            <span className="record-row-copy">
              <strong>Learning streak</strong>
              <span>{snapshot.streakLabel}</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </RecordLink>
          {message && <StateNotice>{message}</StateNotice>}
          <RecordDetails label="What counts as practice">
            <p>Finishing a lesson, a machine, a workshop, a problem or a short lesson. Going back over something counts too. Scrolling For you doesn’t.</p>
            <p>{copy.local}</p>
          </RecordDetails>
        </>
      )}
      {notice && <StateNotice error>{notice}</StateNotice>}
    </RecordPage>
  );
}
