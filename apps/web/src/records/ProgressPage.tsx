import { achievementSnapshot, dailyGoalSnapshot, dayOf, screenStates, type LearningHome } from "@brainbuilder/learning-model";
import { useState } from "react";
import { useLearningStore } from "../adaptive/store";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { ArrowRight, CalendarDays, Check, ListChecks, Target } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { usePreferences } from "../settings/Preferences";
import { ScreenState, StateNotice } from "../states/ScreenState";
import { CustomPaths } from "./LearningRecords";
import { anythingDue, DoneList, GoOver, UnderwayList } from "./HistoryViews";
import { countDone, useHistory, wholeRecord, type Done } from "./history";
import { useRecordTime } from "./RecordPage";
import "./records.css";

const day = 86_400_000;
/** Newest first, a day at a time. Saves from before dates were kept go at the end. */
function byDay(done: readonly Done[], now: number) {
  const days: { name: string; items: Done[] }[] = [];
  for (const one of done) {
    const name = !one.at ? "Earlier" : dayOf(one.at) === dayOf(now) ? "Today" : dayOf(one.at) === dayOf(now - day) ? "Yesterday" : new Date(one.at).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
    const last = days.at(-1);
    if (last?.name === name) last.items.push(one); else days.push({ name, items: [one] });
  }
  return days;
}

/** One page for everything: what's under way, what's ready to go over, and what's been finished. */
export function ProgressPage({ paths, onNavigate }: { paths: LearningHome["paths"]; onNavigate: Navigate }) {
  const now = useRecordTime(), history = useHistory(now), { state, unavailable, storageNotice } = useLearningStore(), { preferences } = usePreferences();
  const [shown, setShown] = useState(12);
  const goal = dailyGoalSnapshot(state, preferences.dailyGoal ?? 1, now), days = goal.week.filter((one) => one.practiced).length;
  const milestones = achievementSnapshot(state, wholeRecord(history));
  const nextUp = milestones.milestones.find((one) => !one.earned);
  const help = { label: "Open Help", href: "/help/your-data", onAction: () => onNavigate("/help/your-data") };
  const fresh = !history.done.length && !history.underway.length;
  return <section className="bb-page record-page hi-progress">
    <h1>Progress</h1>
    {unavailable.progress && <ScreenState kind="error" {...screenStates.recordsUnavailable} action={help} />}
    {storageNotice && !unavailable.progress && <StateNotice title="Saved learning" error action={help}>{storageNotice}</StateNotice>}
    {fresh ? <section className="hi-fresh"><h2>Nothing finished yet</h2><p>Lessons, machines, problems and workshops all land here when you finish them.</p><ActionLink href="/" onNavigate={onNavigate}>Go to the bench</ActionLink></section>
      : <p className="hi-sum">{history.done.length ? `You’ve finished ${countDone(history.done)}.` : "Nothing finished yet, but you’re on your way."}</p>}
    <section className="hi-week" aria-labelledby="week-heading"><h2 id="week-heading">{days ? `${days} of the last 7 days` : "The last 7 days"}</h2>
      <ol>{goal.week.map((one) => <li key={one.date} data-on={one.practiced || undefined} data-today={one.today || undefined}><span aria-hidden="true">{new Date(`${one.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "narrow" })}</span><i aria-hidden="true">{one.practiced && <Check size={18} strokeWidth={4} />}</i><span className="sr-only">{new Date(`${one.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" })}: {one.practiced ? "learnt something" : "nothing yet"}</span></li>)}</ol>
      <nav aria-label="Days and goals"><RouteLink to="/activity" onNavigate={onNavigate}><CalendarDays size={20} aria-hidden="true" />Calendar</RouteLink><RouteLink to="/goals" onNavigate={onNavigate}><Target size={20} aria-hidden="true" />Daily goal: {goal.progress} of {goal.target}</RouteLink><RouteLink to="/study-plans" onNavigate={onNavigate}><ListChecks size={20} aria-hidden="true" />Study plan</RouteLink></nav></section>
    {history.underway.length > 0 && <section aria-labelledby="underway-heading"><h2 id="underway-heading">Part way through</h2><UnderwayList items={history.underway} onNavigate={onNavigate} /></section>}
    {paths.length > 0 && <CustomPaths paths={paths} onNavigate={onNavigate} />}
    <section aria-labelledby="over-heading"><h2 id="over-heading">{anythingDue(history.due) ? "Ready to go over" : "Going over it again"}</h2><GoOver due={history.due} onNavigate={onNavigate} />
      <RouteLink className="hi-more" to="/reviews" onNavigate={onNavigate}>{history.due.ideas === 1 ? "One short lesson to go over" : history.due.ideas ? `${history.due.ideas} short lessons to go over` : "Review queue"}<ArrowRight size={18} aria-hidden="true" /></RouteLink></section>
    {history.done.length > 0 && <section aria-labelledby="done-heading"><h2 id="done-heading">Finished</h2>
      {byDay(history.done.slice(0, shown), now).map((one) => <div key={one.name} className="hi-day"><h3>{one.name}</h3><DoneList items={one.items} onNavigate={onNavigate} /></div>)}
      {history.done.length > shown && <Button variant="secondary" onClick={() => setShown(shown + 24)}>Show more</Button>}</section>}
    {!unavailable.progress && <RouteLink className="hi-milestones" to="/achievements" onNavigate={onNavigate}><span><strong>{milestones.earned} of {milestones.total} milestones</strong><small>{nextUp ? `Next is “${nextUp.title}”: ${nextUp.progressLabel}` : "That’s all of them."}</small></span><ArrowRight size={20} aria-hidden="true" /></RouteLink>}
    <p className="bb-local-note">Everything here stays on this device.</p>
  </section>;
}
