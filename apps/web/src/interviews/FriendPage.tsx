import { patterns, talks, type Marked } from "@brainbuilder/courseware/kit";
import { findCodingProblem, type CodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useState } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { Rich } from "../design/course";
import { ArrowRight } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { shownValue } from "../workbench/work";
import { Marks } from "./Marks";
import ProgramView from "./ProgramView";
import { Sheet } from "./Sheet";
import { interviewsHref } from "./store";

const friendHref = "/interviews/friend", levels = ["Easy", "Medium", "Hard"] as const;
/** For whoever's playing the interviewer. They needn't know how to do any of these. */
export function FriendPage({ onNavigate }: { onNavigate: Navigate }) {
  const [level, setLevel] = useState<(typeof levels)[number]>("Medium"), all = patterns.flatMap((one) => one.problems).map((id) => findCodingProblem(id)!).filter((one) => one.difficulty === level);
  useEffect(() => { document.title = "Be the interviewer — Brainbuilder"; }, []);
  return <Sheet back={{ href: interviewsHref, label: "Back to the interview course" }} steps={2} current={0} label="Part" onNavigate={onNavigate}>
    <div className="iv-ask"><div><h1 tabIndex={-1}>You’re the interviewer</h1><p>Give this page to a friend, or swap over and ask them. It tells you what to say, what to answer and what to listen for, so you needn’t know how to do it yourself.</p></div>
      <fieldset className="iv-picks"><legend>How hard?</legend>{levels.map((one) => <button key={one} type="button" aria-pressed={level === one} onClick={() => setLevel(one)}>{one}</button>)}</fieldset>
      <p>Pick one they haven’t done, and don’t let them see your screen.</p>
      <ol className="iv-board">{all.map((one) => <li key={one.id}><RouteLink to={`${friendHref}/${one.id}`} onNavigate={onNavigate}><i aria-hidden="true"><ArrowRight size={18} /></i><span><strong>{one.title}</strong><span>{one.ask}</span></span></RouteLink></li>)}</ol></div>
  </Sheet>;
}
export function FriendNotes({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const talk = talks[problem.id], one = problem.examples[0], [nudges, setNudges] = useState(0), [given, setGiven] = useState<Partial<Marked>>({});
  useEffect(() => { document.title = `Interviewer’s notes: ${problem.title} — Brainbuilder`; }, [problem]);
  return <Sheet back={{ href: friendHref, label: "Back to the list" }} steps={2} current={1} label="Part" onNavigate={onNavigate}>
    <div className="iv-ask iv-script"><div><h1 tabIndex={-1}>{problem.title}</h1><p>Give them about 40 minutes. They can write in <RouteLink to="/workspace" onNavigate={onNavigate}>an empty workspace</RouteLink>, or on paper.</p></div>
      <section className="ck-task"><h2>1. Read this out</h2><p className="iv-aloud">“{problem.ask}”</p><p className="iv-eg">Then give them an example. Given <code>{one.input.map(shownValue).join(" and ")}</code>, the answer’s <code>{shownValue(one.output)}</code>.</p></section>
      <section className="ck-task"><h2>2. If they ask, tell them</h2><p>Don’t offer these. If they start writing without asking anything, that’s worth remembering.</p><dl className="iv-notes">{talk.asks.map(([ask, told]) => <div key={ask}><dt><Rich>{ask}</Rich></dt><dd><Rich>{told}</Rich></dd></div>)}<div><dt>Anything else</dt><dd><Rich>{problem.constraints.join(". ")}</Rich>.</dd></div></dl></section>
      <section className="ck-task"><h2>3. Before they write anything</h2><p>Ask “what’s the simplest way that would work?” They should say something like this.</p><p className="iv-slow"><Rich>{talk.slow.way}</Rich> That’s {talk.slow.time}.</p><p>Then ask “could you do better?” This is what you’re listening for: <Rich>{talk.clue}</Rich></p></section>
      <section className="ck-task"><h2>4. If they’re stuck</h2><p>Wait. A minute of quiet is fine. Then give them the smallest nudge you can.</p>{nudges > 0 && <ol className="wb-steps">{talk.plan.slice(0, nudges).map((step) => <li key={step}>{step}</li>)}</ol>}{nudges < talk.plan.length && <div className="ck-keys"><Button variant="secondary" onClick={() => setNudges(nudges + 1)}>{nudges ? "The next nudge" : "Show me a nudge"}</Button></div>}</section>
      <section className="ck-task"><h2>5. When they’ve finished</h2><p>Ask them to go through it with your example, a line at a time. Then “what does it cost?” It should be {talk.time} in time and {talk.room} in room. <Rich>{talk.size}</Rich></p><details className="iv-first"><summary>See a good answer</summary><p><Rich>{talk.say}</Rich></p><ProgramView block={{ kind: "program", id: "friend", title: "In code", text: "Theirs can look quite different and still be right.", problem: problem.id }} /></details></section>
      <section className="ck-task"><h2>6. One more thing</h2><p className="iv-aloud">“{talk.next.ask}”</p><p><Rich>{talk.next.ours}</Rich></p></section>
      <section className="ck-task"><h2>7. Tell them how it went</h2><Marks given={given} onMark={(id, mark) => setGiven((now) => ({ ...now, [id]: mark }))} /><p>Say one thing they did well, then the one that would’ve helped most. Then swap.</p></section>
      <div className="ck-keys"><ActionLink href={friendHref} onNavigate={onNavigate}>Another question<ArrowRight size={20} aria-hidden="true" /></ActionLink></div></div>
  </Sheet>;
}
