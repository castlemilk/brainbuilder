import { useState } from "react";
import { machineName } from "@brainbuilder/learning-model";
import { keepAnswered } from "@brainbuilder/courseware/kit";
import { Button } from "../design/components";
import { Choices, CoursePicture, CourseProvider, termMap } from "../design/course";
import { TopicIcon } from "../design/icons";
import { PartBox, PartImage } from "../design/workshop/Machines";
import { ArrowRight } from "../design/icons/glyphs";
import { RouteLink } from "../components/RouteLink";
import { changeCourses } from "../courses/store";
import type { Navigate } from "../lib/navigation";
import { countToday, getWorkshop } from "../workshop/store";
import { kindName, type Done, type History, type Keepsake, type Picture, type Underway } from "./history";
import "./history.css";

export function HistoryPicture({ picture, size }: { picture: Picture; size: number }) {
  if ("course" in picture) return <CoursePicture picture={picture.course} size={size} />;
  return "part" in picture ? <PartImage part={picture.part} size={size} /> : <TopicIcon id={picture.topic} size={size} />;
}
/** The first one says the month, so a date from last year isn't mistaken for this one. */
export const onDate = (at: number, now = Date.now()) => new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: new Date(at).getFullYear() === new Date(now).getFullYear() ? undefined : "numeric" });
export const soFar = (one: Underway) => `${one.done} of ${one.total} ${one.unit}s done`;

/** Part way through, and one press from carrying on. */
export function UnderwayList({ items, onNavigate }: { items: readonly Underway[]; onNavigate: Navigate }) {
  return <ul className="hi-underway">{items.map((one) => <li key={one.id}><RouteLink to={one.href} onNavigate={onNavigate} aria-label={`Carry on with ${one.title}`}>
    <HistoryPicture picture={one.picture} size={96} />
    <span><strong>{one.title}</strong><span>{one.kind === "machine" ? one.next : `${one.resuming ? "Part way through" : "Next is"} “${one.next}”`}</span><progress value={one.done} max={one.total} aria-hidden="true" /><small>{soFar(one)}</small></span>
    <ArrowRight size={20} aria-hidden="true" /></RouteLink></li>)}</ul>;
}

export function KeepsakeTile({ item, now, onNavigate }: { item: Keepsake; now: number; onNavigate: Navigate }) {
  return <RouteLink className="bb-shelf-tile hi-keepsake" to={item.href} onNavigate={onNavigate}><span className="bb-shelf-stand"><HistoryPicture picture={item.picture} size={132} /></span><span className="bb-shelf-words"><strong>{item.title}</strong><small>{item.note}{item.at ? `, finished ${onDate(item.at, now)}` : ", finished"}</small></span></RouteLink>;
}

export function DoneList({ items, onNavigate }: { items: readonly Done[]; onNavigate: Navigate }) {
  return <ul className="hi-done">{items.map((one) => <li key={one.id}><RouteLink to={one.href} onNavigate={onNavigate}><strong>{one.title}</strong><small>{one.from ? `${kindName(one.kind)}, ${one.from}` : kindName(one.kind)}</small></RouteLink></li>)}</ul>;
}

/** What's ready to be gone over: questions from lessons, answered right here, and machines that have drifted. */
export function GoOver({ due, onNavigate }: { due: History["due"]; onNavigate: Navigate }) {
  // The list is kept as it was, so an answer stays on the screen until they move on.
  const [keeps] = useState(due.keeps), [at, setAt] = useState(0), [answered, setAnswered] = useState(false);
  const one = keeps[at];
  return <div className="hi-over">
    {one && <section className="hi-ask" aria-label="A question from a lesson"><p>From “{one.lesson.title}”{keeps.length > 1 && `, ${at + 1} of ${keeps.length}`}</p>
      <CourseProvider value={{ terms: termMap(one.course.terms) }}><Choices key={one.id} ask={one.keep.ask} choices={[...one.keep.choices]} onFirst={(right) => { changeCourses((all) => keepAnswered(all, one.id, right)); countToday(); setAnswered(true); }} /></CourseProvider>
      {answered && <Button variant="secondary" onClick={() => { setAt(at + 1); setAnswered(false); }}>{at + 1 < keeps.length ? "Next question" : "That’s all of them"}</Button>}</section>}
    {due.machines.length > 0 && <div className="hi-drift">{due.machines.map((machine) => <PartBox key={machine.id} part={machine.part} title={`Retune ${machineName(getWorkshop(), machine.id)}`} minutes={1} href={`/shelf/${machine.id}/retune`} onNavigate={onNavigate} />)}</div>}
    {!one && !due.machines.length && !due.ideas && <p>{keeps.length ? "All gone over. They’ll come back a bit further apart next time." : due.next ? `Nothing yet. The next one’s ready ${onDate(due.next)}.` : "Nothing yet. A day or so after you finish something, it comes back here as one quick question."}</p>}
  </div>;
}
export const anythingDue = (due: History["due"]) => due.keeps.length + due.machines.length + due.ideas > 0;
