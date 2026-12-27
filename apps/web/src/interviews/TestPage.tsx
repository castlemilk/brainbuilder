import { approachName, drawTest, minutesLeft, patterns, timedTest, timedTests, type OpenTest, type TestRecord, type TimedTest } from "@brainbuilder/courseware/kit";
import { languages } from "@brainbuilder/courseware/runner";
import { codingProblems, findCodingProblem, setOfProblem, type CodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useRef, useState } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { ArrowRight, Check, Clock3, Task } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { TaskTab } from "../practice/ProblemTabs";
import { saveDraft } from "../practice/storage";
import { Workbench } from "../workbench/Workbench";
import { problemWork } from "../workbench/work";
import { countToday } from "../workshop/store";
import { HereCheck } from "./HereCheck";
import { Sheet } from "./Sheet";
import { changeInterviews, getInterviews, interviewsHref, useInterviews } from "./store";

const testHref = "/interviews/test", draftOf = (id: string) => `test.${id}`;
const numbered = ["None", "One", "Two", "Three"], said = (minutes: number) => (minutes === 1 ? "1 minute" : `${minutes} minutes`);
/** Problems this device can check on its own, leaving out the ones the course walks through. */
const taught = new Set(patterns.flatMap((one) => one.problems));
const pool = codingProblems.filter((one) => setOfProblem(one.id) && !taught.has(one.id)).map(({ id, difficulty, here }) => ({ id, difficulty, approach: here?.approach }));
/** One that's still going, unless something in it has since gone. */
const going = (open: OpenTest | undefined) => (open && timedTest(open.test) && open.problems.every((id) => findCodingProblem(id)) ? open : undefined);

function useMinutesLeft(open: OpenTest) {
  const [left, setLeft] = useState(() => minutesLeft(open, Date.now()));
  useEffect(() => { const look = () => setLeft(minutesLeft(open, Date.now())), timer = window.setInterval(look, 5000); look(); return () => window.clearInterval(timer); }, [open]);
  return left;
}
/** It goes past nothing without stopping anybody. Time running out is worth knowing, and it isn't the end. */
function Left({ open }: { open: OpenTest }) {
  const left = useMinutesLeft(open);
  return <p className="iv-clock" data-over={left <= 0 || undefined}><Clock3 size={19} aria-hidden="true" />{left > 0 ? <>{left} min<span className="sr-only"> left</span></> : left === 0 ? "Time’s up" : `${-left} min over`}</p>;
}

export function TestPage({ onNavigate }: { onNavigate: Navigate }) {
  const state = useInterviews(), open = going(state.openTest), [ended, setEnded] = useState<TestRecord>(), page = useRef<HTMLElement>(null), stage = ended ? 2 : open ? 1 : 0, first = useRef(stage);
  useEffect(() => { document.title = "Timed tests — Brainbuilder"; }, []);
  useEffect(() => { if (first.current === stage) return; first.current = -1; page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); window.scrollTo?.({ top: 0 }); }, [stage]);
  function begin(test: TimedTest) {
    const now = getInterviews(), past = now.tests ?? [], seen = new Set([...past.flatMap((one) => one.problems), ...Object.keys(now.rounds)]);
    const problems = drawTest(test, pool, seen, 31 * past.length + timedTests.indexOf(test) + 1);
    changeInterviews((kept) => ({ ...kept, openTest: { test: test.id, problems, startedAt: Date.now(), solved: {} } })); setEnded(undefined);
  }
  function finish(now: OpenTest) {
    const record: TestRecord = { test: now.test, at: Date.now(), minutes: Math.floor((Date.now() - now.startedAt) / 60_000), problems: now.problems, solved: now.problems.filter((id) => now.solved[id] !== undefined) };
    changeInterviews(({ openTest: _, ...kept }) => ({ ...kept, tests: [...(kept.tests ?? []), record] })); countToday(); setEnded(record);
  }
  return <Sheet ref={page} back={{ href: interviewsHref, label: open ? "Leave the test. The clock carries on." : "Back to the interview course" }} steps={3} current={stage} label="Part" aside={open && !ended ? <Left open={open} /> : undefined} onNavigate={onNavigate}>
    {ended ? <Ended record={ended} onAgain={() => setEnded(undefined)} onNavigate={onNavigate} /> : open ? <Board open={open} onFinish={() => finish(open)} onNavigate={onNavigate} /> : <Pick past={state.tests ?? []} onBegin={begin} />}
  </Sheet>;
}
function Pick({ past, onBegin }: { past: readonly TestRecord[]; onBegin: (test: TimedTest) => void }) {
  return <div className="iv-ask"><div><h1 tabIndex={-1}>Pick a test</h1><p>You won’t have seen these questions, and nothing says what they’re about. There are no hints. You get different ones each time.</p></div>
    <ul className="iv-tests">{timedTests.map((test) => { const mine = past.filter((one) => one.test === test.id), best = Math.max(0, ...mine.map((one) => one.solved.length));
      return <li key={test.id} className="ck-task"><h2>{test.name}</h2><p>{test.says}</p><p className="iv-facts"><span><Clock3 size={19} aria-hidden="true" />{test.minutes} minutes</span>{mine.length > 0 && <span><Check size={19} strokeWidth={3} aria-hidden="true" />Your best: {best} of {test.wants.length}</span>}</p>
        <div className="ck-keys"><Button variant={mine.length || test.id !== "warm-up" ? "secondary" : undefined} onClick={() => onBegin(test)}>Start<span className="sr-only"> {test.name}</span><ArrowRight size={20} aria-hidden="true" /></Button></div></li>; })}</ul></div>;
}
function Board({ open, onFinish, onNavigate }: { open: OpenTest; onFinish: () => void; onNavigate: Navigate }) {
  const done = open.problems.filter((id) => open.solved[id] !== undefined).length, all = done === open.problems.length, [sure, setSure] = useState(false), left = useMinutesLeft(open);
  return <div className="iv-ask"><div><h1 tabIndex={-1}>{all ? "They’re all right." : timedTest(open.test)!.name}</h1><p>{all ? "You can stop the clock now." : left > 0 ? "Read them all before you start one. Do them in any order." : "Time’s up, so this is where a real one would stop. Carry on if you’d like to finish."}</p></div>
    <ol className="iv-board">{open.problems.map((id, i) => { const problem = findCodingProblem(id)!, minutes = open.solved[id];
      return <li key={id}><RouteLink to={`${testHref}/${id}`} onNavigate={onNavigate} data-done={minutes !== undefined || undefined}><i aria-hidden="true">{minutes !== undefined ? <Check size={20} strokeWidth={3.5} /> : i + 1}</i><span><strong>{problem.title}</strong><span>{problem.ask}</span><small>{minutes !== undefined ? `Right, ${minutes ? `${said(minutes)} in` : "in the first minute"}` : problem.difficulty}</small></span></RouteLink></li>; })}</ol>
    {all || left <= 0 ? <div className="ck-keys"><Button onClick={onFinish}>Finish the test<ArrowRight size={20} aria-hidden="true" /></Button></div>
      : sure ? <div className="iv-sure" role="group" aria-label="Finish now?"><p>You’ve got {said(left)} left. Finish now?</p><div className="ck-keys"><Button onClick={onFinish}>Yes, finish</Button><Button variant="secondary" onClick={() => setSure(false)}>Keep going</Button></div></div>
      : <div className="ck-keys"><Button variant="secondary" onClick={() => setSure(true)}>Finish early</Button></div>}</div>;
}
function Ended({ record, onAgain, onNavigate }: { record: TestRecord; onAgain: () => void; onNavigate: Navigate }) {
  const right = record.solved.length, all = record.problems.length, test = timedTest(record.test)!, over = record.minutes > test.minutes;
  return <section className="iv-end"><h1 tabIndex={-1}>{right === all ? "All of them." : right ? `${numbered[right]} of ${all} right.` : "None this time."}</h1>
    <p>{right === all ? `In ${said(record.minutes)}, out of ${test.minutes}.` : right ? "In a real one, what you’d written of the others would count for something too." : "Those were questions you’d never seen, with nobody helping. Now you know what they were about, have another go at one with no clock."}{over && ` You went ${said(record.minutes - test.minutes)} over.`}</p>
    <h2>What they were about</h2>
    <ul className="iv-about">{record.problems.map((id) => { const problem = findCodingProblem(id)!, name = approachName(problem.here?.approach); return <li key={id} data-done={record.solved.includes(id) || undefined}><span><strong>{problem.title}</strong><span>{name ? `${name}. ` : ""}{record.solved.includes(id) ? "You got it." : "Not yet."}</span></span><RouteLink to={`/practice/${id}`} onNavigate={onNavigate}>{record.solved.includes(id) ? "See our answer" : "Try it with hints"}<span className="sr-only">: {problem.title}</span></RouteLink></li>; })}</ul>
    <div className="ck-keys"><ActionLink href={interviewsHref} onNavigate={onNavigate}>See what’s next<ArrowRight size={20} aria-hidden="true" /></ActionLink><Button variant="secondary" onClick={onAgain}>Another test</Button></div></section>;
}

/** One question from a test. There's the task and the code, and nothing else. */
export function TestProblemPage({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const state = useInterviews(), open = going(state.openTest);
  const [work] = useState(() => {
    const work = { ...problemWork(problem), id: draftOf(problem.id) };
    // The first time it's opened in a test, whatever was written in it last time is put away.
    if (open && !open.opened?.includes(problem.id)) for (const language of languages) saveDraft(work.id, language, work.start[language]);
    return work;
  });
  useEffect(() => { document.title = `Timed test: ${problem.title} — Brainbuilder`; if (!open?.problems.includes(problem.id)) onNavigate(testHref); else if (!open.opened?.includes(problem.id)) changeInterviews((kept) => (kept.openTest ? { ...kept, openTest: { ...kept.openTest, opened: [...(kept.openTest.opened ?? []), problem.id] } } : kept)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open?.problems.includes(problem.id)) return <main id="main-content" className="ck-lesson" role="status" />;
  const solved = () => changeInterviews((kept) => (kept.openTest && kept.openTest.solved[problem.id] === undefined ? { ...kept, openTest: { ...kept.openTest, solved: { ...kept.openTest.solved, [problem.id]: Math.floor((Date.now() - kept.openTest.startedAt) / 60_000) } } } : kept));
  return <Workbench work={work} back={{ href: testHref, label: "Back to the questions. Your code’s kept." }} note={<Left open={open} />} onNavigate={onNavigate}
    check={({ language, code }) => <HereCheck problem={problem} language={language} code={code} onPassed={solved}><ActionLink href={testHref} onNavigate={onNavigate}>Back to the questions<ArrowRight size={19} aria-hidden="true" /></ActionLink></HereCheck>}
    tabs={() => [{ id: "task", label: "Task", icon: Task, content: <TaskTab problem={problem} /> }]} />;
}
