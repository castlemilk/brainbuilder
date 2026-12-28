import { aboutYou, algorithmLesson, algorithmsId, codingInterviews as course, groundwork, lessonKey, nextStep, nextUnseen, patterns, roundsDue, stepsFor, storiesReady, stories, type Courses, type Interviews, type Pattern, type Step } from "@brainbuilder/courseware/kit";
import { codingProblems, findCodingProblem } from "@brainbuilder/learning-model";
import { useEffect } from "react";
import { RouteLink } from "../components/RouteLink";
import { useCourses } from "../courses/store";
import "../courses/courses.css";
import { ActionLink } from "../design/components";
import { CoursePicture, CourseProvider, Rich, termMap, WordList } from "../design/course";
import { TopicIcon, type TopicId } from "../design/icons";
import { ArrowRight, Check } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { readPracticeProgress } from "../practice/storage";
import "./interviews.css";
import { hrefOf, interviewsHref, closing, lessonDone, opening, useInterviews } from "./store";

const lessonOf = (id: string) => course.lessons.find((one) => one.id === id)!, problemOf = (id: string) => findCodingProblem(id)!;
const surroundings = { terms: termMap(course.terms) }, minutes = (count: number) => `${count} minutes`;
/** What the big key says, and the line under it. */
export function saying(step: Step): { key: string; line: string } {
  if (step.do === "lesson") { const one = lessonOf(step.lesson); return { key: one.title, line: `A lesson. About ${minutes(one.minutes)}.` }; }
  if (step.do === "spot") return { key: "Which approach?", line: "Five quick questions with nothing to say what they’re about." };
  const { title } = problemOf(step.problem);
  if (step.do === "lines") return { key: title, line: "Every line’s there. Put them in order." };
  if (step.do === "plan") return { key: title, line: "The plan’s written in. You write the code." };
  return step.again ? { key: `${title}, again`, line: "You did this one a while ago. See if it’s stuck." } : { key: title, line: "A practice round, with nobody helping." };
}
const isDone = (step: Step, state: Interviews, courses: Courses) => step.do === "lesson" ? lessonDone(courses, step.lesson) : step.do === "spot" ? false : step.do === "round" ? !!state.rounds[step.problem] : !!state[step.do][step.problem];

export function InterviewCourse({ onNavigate }: { onNavigate: Navigate }) {
  const courses = useCourses(), state = useInterviews(), now = Date.now();
  const open = state.open && findCodingProblem(state.open.problem) ? state.open : undefined;
  const step = open ? { do: "round" as const, problem: open.problem } : nextStep(state, (id) => lessonDone(courses, id), opening, now), words = step && saying(step);
  const begun = course.lessons.some((one) => courses.lessons[lessonKey(course.id, one.id)]) || Object.keys(state.rounds).length + Object.keys(state.spots).length > 0;
  const due = roundsDue(state, now).length, slips = nextUnseen(state, now, 99).filter((one) => state.spots[one.id] && state.spots[one.id].due <= now).length;
  const current = step && "problem" in step ? patterns.find((one) => one.problems.includes(step.problem))?.id : step?.do === "lesson" ? patterns.find((one) => one.lesson === step.lesson)?.id : undefined;
  const waiting = state.openTest ? { href: "/interviews/test", key: "Carry on with your test", line: "The clock’s still going." } : state.openMock ? { href: "/interviews/mock", key: "Carry on with your interview", line: "Your place is kept." } : undefined;
  const tests = state.tests?.length ?? 0, mocks = state.mocks?.length ?? 0, written = storiesReady(state.stories).length, told = aboutYou.filter((one) => state.told?.[one.id]).length;
  useEffect(() => { document.title = `${course.title} — Brainbuilder`; }, []);
  return <CourseProvider value={surroundings}><div className="ck-course iv-course">
    <header className="ck-hero"><div><h1>{course.title}</h1><p>{course.promise}</p>
      {waiting ? <><ActionLink href={waiting.href} onNavigate={onNavigate}>{waiting.key}<ArrowRight size={20} aria-hidden="true" /></ActionLink><p className="ck-hero-next">{waiting.line}</p></> : step && words ? <><ActionLink href={hrefOf(step)} onNavigate={onNavigate}>{open ? "Carry on with your round" : begun ? words.key : "Start"}<ArrowRight size={20} aria-hidden="true" /></ActionLink><p className="ck-hero-next">{open ? words.key : begun ? words.line : `First: ${words.key}. ${words.line}`}</p></>
        : <><ActionLink href="/interviews/round" onNavigate={onNavigate}>Do a round anyway<ArrowRight size={20} aria-hidden="true" /></ActionLink><p className="ck-hero-next">You’re up to date. Things come back when it’s time to see if they’ve stuck.</p></>}
    </div><CoursePicture picture={course.picture} size={380} eager /></header>
    <section className="iv-doors" aria-label="Practise any time">
      <RouteLink to="/interviews/spot" onNavigate={onNavigate}><TopicIcon id="choosing" size={60} /><span><strong>Which approach?</strong><span>Five questions, no clues. Say what each one wants.</span>{slips > 0 && <small>{slips} to try again</small>}</span></RouteLink>
      <RouteLink to="/interviews/round" onNavigate={onNavigate}><TopicIcon id="every-pair" size={60} /><span><strong>A practice round</strong><span>Ask, plan, write it, then say what it costs.</span>{due > 0 && <small>{due} due again</small>}</span></RouteLink>
    </section>
    <section className="iv-way" aria-labelledby="iv-way"><h2 id="iv-way">The way there</h2>
      <details className="iv-first iv-ground"><summary>New to all of this? Start with the basics</summary><p>What’s in a computer’s memory, what big-O means, and each way of keeping things. Skip any you know.</p><ol>{groundwork.map(({ course: from, lesson }) => { const here = from === "here", one = here ? lessonOf(lesson) : algorithmLesson(lesson)!, key = lessonKey(here ? course.id : algorithmsId, lesson);
        return <li key={lesson}><RouteLink to={`/courses/${here ? course.id : algorithmsId}/lessons/${lesson}`} onNavigate={onNavigate}>{one.title}</RouteLink><small>{courses.lessons[key]?.doneAt ? "Done" : minutes(one.minutes)}</small></li>; })}</ol></details>
      <ul className="iv-start">{opening.map((id) => <LessonRow key={id} id={id} done={lessonDone(courses, id)} next={step?.do === "lesson" && step.lesson === id} onNavigate={onNavigate} />)}</ul>
      {patterns.map((one) => <Approach key={one.id} one={one} state={state} courses={courses} next={step} open={one.id === current} onNavigate={onNavigate} />)}
    </section>
    <section className="iv-way" aria-labelledby="iv-real"><div><h2 id="iv-real">The real thing</h2><p>Come here once you’ve met a few of the approaches. You don’t have to have done them all.</p></div>
      <ul className="iv-start">{closing.map((id) => <LessonRow key={id} id={id} done={lessonDone(courses, id)} next={false} onNavigate={onNavigate} />)}</ul>
      <div className="iv-doors">
        <RouteLink to="/interviews/about-you" onNavigate={onNavigate}><TopicIcon id="hashing" size={60} /><span><strong>Questions about you</strong><span>Five stories to have ready, and {aboutYou.length} questions to try them on.</span>{(written > 0 || told > 0) && <small>{written} of {stories.length} stories, {told} said out loud</small>}</span></RouteLink>
        <RouteLink to="/interviews/test" onNavigate={onNavigate}><TopicIcon id="growth" size={60} /><span><strong>A timed test</strong><span>Two or three questions you’ve never seen, and a clock.</span>{tests > 0 && <small>{tests} done</small>}</span></RouteLink>
        <RouteLink to="/interviews/mock" onNavigate={onNavigate}><TopicIcon id="there-and-back" size={60} /><span><strong>A whole interview</strong><span>All 45 minutes on your own, and a mark for each part.</span>{mocks > 0 && <small>{mocks} done</small>}</span></RouteLink>
        <RouteLink to="/interviews/friend" onNavigate={onNavigate}><TopicIcon id="two-fingers" size={60} /><span><strong>Be the interviewer</strong><span>Everything a friend needs to interview you, or you them.</span></span></RouteLink>
        <RouteLink to="/interviews/recap" onNavigate={onNavigate}><TopicIcon id="remember" size={60} /><span><strong>The night before</strong><span>Every approach on one page: what to listen for, what it costs, and the slip to watch for.</span></span></RouteLink>
      </div></section>
    <section className="ck-opening"><p><Rich>{course.opening}</Rich></p><div><h2>By the end you can</h2><ul>{course.can.map((can) => <li key={can}><Check size={20} strokeWidth={3} aria-hidden="true" />{can}</li>)}</ul></div></section>
    <details className="ck-fold"><summary>Words in this course</summary><WordList terms={course.terms} /></details>
  </div></CourseProvider>;
}
function LessonRow({ id, done, next, onNavigate }: { id: string; done: boolean; next: boolean; onNavigate: Navigate }) {
  const one = lessonOf(id);
  return <li><RouteLink className="iv-lesson" data-done={done || undefined} data-next={next || undefined} to={`${interviewsHref}/lessons/${id}`} onNavigate={onNavigate}><i aria-hidden="true">{done && <Check size={18} strokeWidth={3.5} />}</i><span><strong>{one.title}</strong><small>{done ? "Done" : `Lesson, ${minutes(one.minutes)}`}</small></span></RouteLink></li>;
}
const icons = { links: "chains", trees: "trees", heap: "heaps", stack: "stacks", search: "searching", graph: "graphs", tryall: "backtracking", build: "dynamic", greedy: "greedy", intervals: "add-each-stretch", hash: "remember", pointers: "two-fingers", window: "sliding-window", totals: "ranges" } as const satisfies Record<Pattern["id"], TopicId>;
const levels = ["Easy", "Medium", "Hard", "Very hard"], taught = new Set(patterns.flatMap((one) => one.problems));
/** Every other problem that wants the same approach, easiest first. */
const alike = codingProblems.filter((one) => one.here?.approach && !taught.has(one.id)).sort((a, b) => levels.indexOf(a.difficulty) - levels.indexOf(b.difficulty));
const ways = [["lines", "Lines", "Put the lines in order"], ["plan", "Plan", "Write it with the plan"], ["round", "Alone", "A practice round"]] as const;
function Approach({ one, state, courses, next, open, onNavigate }: { one: Pattern; state: Interviews; courses: Courses; next?: Step; open: boolean; onNavigate: Navigate }) {
  const steps = stepsFor(one.id), done = steps.filter((step) => isDone(step, state, courses)).length;
  const others = alike.filter((other) => other.here!.approach === one.id), solved = readPracticeProgress().solved;
  return <details className="iv-approach" open={open || undefined}><summary><TopicIcon id={icons[one.id]} size={56} /><span><strong>{one.name}</strong><span>{one.does}</span></span><small>{done === steps.length ? <Check size={22} strokeWidth={3} aria-label="All done" /> : <>{done}<span className="sr-only"> done</span> of {steps.length}</>}</small></summary>
    <div className="iv-inside">
      <ul className="iv-start"><LessonRow id={one.lesson} done={lessonDone(courses, one.lesson)} next={next?.do === "lesson" && next.lesson === one.lesson} onNavigate={onNavigate} /></ul>
      <details className="iv-first"><summary>New to this? Start with the basics</summary><ul>{one.first.map((id) => <li key={id}><RouteLink to={`/courses/${algorithmsId}/lessons/${id}`} onNavigate={onNavigate}>{algorithmLesson(id)!.title}</RouteLink><small>{courses.lessons[lessonKey(algorithmsId, id)]?.doneAt ? "Done" : minutes(algorithmLesson(id)!.minutes)}</small></li>)}</ul></details>
      <h3>Write these</h3>
      <ol className="iv-problems">{one.problems.map((id) => { const problem = problemOf(id); return <li key={id}><span><strong>{problem.title}</strong><small>{problem.difficulty}</small></span>
        <div role="group" aria-label={problem.title}>{ways.map(([way, short, long]) => { const step = { do: way, problem: id } as Step, ticked = isDone(step, state, courses), wanted = !!next && next.do === way && "problem" in next && next.problem === id;
          return <RouteLink key={way} to={hrefOf(step)} onNavigate={onNavigate} title={long} data-done={ticked || undefined} data-next={wanted || undefined}>{ticked && <Check size={16} strokeWidth={3.5} aria-label="Done:" />}{short}<span className="sr-only">: {long.toLowerCase()}, {problem.title}</span></RouteLink>; })}</div></li>; })}</ol>
      {others.length > 0 && <details className="iv-first"><summary>{others.length} more that {others.length === 1 ? "wants" : "want"} this</summary><p>On your own, with hints if you need them.</p><ul>{others.map((other) => <li key={other.id}><RouteLink to={`/practice/${other.id}`} onNavigate={onNavigate}>{other.title}</RouteLink><small>{solved[other.id] ? "Solved" : other.difficulty}</small></li>)}</ul></details>}
    </div></details>;
}
