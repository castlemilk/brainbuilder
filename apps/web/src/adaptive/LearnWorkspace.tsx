import { shortLesson, shortLessons } from "@brainbuilder/courseware/kit";
import { reviewStatus, studyPlan, type AdaptiveState, type MicroLesson, type PlanMinutes } from "@brainbuilder/learning-model";
import type { ReactNode, RefObject } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { CoursePicture } from "../design/course";
import { ArrowLeft, ArrowRight, Check, Layers } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { useRecordTime } from "../records/RecordPage";
import { DurationPicker, SubjectPicker } from "./LearningPrimitives";
import "./short-lesson.css";

export const workspaceTabs = [{ id: "learn", title: "Short lessons" }, { id: "material", title: "Bring your own" }] as const;
type Tab = (typeof workspaceTabs)[number]["id"];
type Props = {
  view: Tab;
  onNavigate: Navigate;
  heading: RefObject<HTMLHeadingElement | null>;
  state: AdaptiveState;
  lessons: MicroLesson[];
  subject: string;
  minutes: PlanMinutes;
  onSubject: (value: string) => void;
  onMinutes: (value: PlanMinutes) => void;
  onStart: (selection: MicroLesson | MicroLesson[]) => void;
  children: ReactNode;
};

/** Every two-minute lesson, by subject, and a way to do a few in a row. */
export function LearnWorkspace({ view, heading, onNavigate, state, lessons, subject, minutes, onSubject, onMinutes, onStart, children }: Props) {
  const now = useRecordTime(), queue = studyPlan(state, lessons, { view: "plan", subject, minutes }, now).queue, some = queue.length;
  if (view === "material") return <div className="sl-all">
    <header><RouteLink className="sl-back" to="/learn" onNavigate={onNavigate}><ArrowLeft size={18} aria-hidden="true" />Short lessons</RouteLink><h1 className="sr-only" tabIndex={-1} ref={heading}>Bring your own</h1></header>
    {children}
  </div>;
  const groups = [...new Set(shortLessons.map((lesson) => lesson.subject))], own = lessons.filter((lesson) => !shortLesson(lesson.id));
  const standing = (id: string) => { const record = state.concepts[id]; return record && <span className="sl-standing"><Check size={16} aria-hidden="true" />{reviewStatus(record, now)}</span>; };
  return <div className="sl-all">
    <header><h1 tabIndex={-1} ref={heading}>Short lessons</h1><p>Two minutes each. Start with whichever one you’d stop to look at.</p></header>
    <section className="sl-row" aria-labelledby="sl-row-title"><h2 id="sl-row-title">Do a few in a row</h2>
      <SubjectPicker value={subject} lessons={lessons} onChange={onSubject} /><DurationPicker value={minutes} onChange={onMinutes} />
      <Button disabled={!some} onClick={() => onStart(queue.map(({ lesson }) => lesson))}>{some === 1 ? "Start the one that’s next" : `Start ${some}`}<ArrowRight size={20} aria-hidden="true" /></Button>
      <p aria-live="polite">{queue.map(({ lesson }) => lesson.title).slice(0, 3).join(", then ")}{some > 3 && `, and ${some - 3} more`}</p></section>
    {groups.map((group) => <section key={group}><h2>{group}</h2><ul className="sl-shelf">{shortLessons.filter((lesson) => lesson.subject === group).map((lesson) => <li key={lesson.id}>
      <RouteLink to={`/learn?lesson=${lesson.id}&start=1`} onNavigate={onNavigate}><CoursePicture picture={lesson.picture} size={128} /><span><strong>{lesson.title}</strong><small>You’ll be able to {lesson.promise}.</small>{standing(lesson.id)}</span></RouteLink></li>)}</ul></section>)}
    <section><h2>Your own</h2>
      {own.length > 0 && <ul className="sl-own">{own.map((lesson) => <li key={lesson.id}><button type="button" onClick={() => onStart(lesson)}><span><strong>{lesson.title}</strong><small>{lesson.subject}</small>{standing(lesson.id)}</span><ArrowRight size={19} aria-hidden="true" /></button></li>)}</ul>}
      <p>Paste in lessons somebody has written for you, or that you’ve made with an assistant.</p>
      <ActionLink variant="secondary" href="/learn?view=material" onNavigate={onNavigate}><Layers size={20} aria-hidden="true" />Bring your own lessons</ActionLink></section>
  </div>;
}
