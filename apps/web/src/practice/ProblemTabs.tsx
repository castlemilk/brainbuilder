import { Key } from "../design/icons/glyphs";
import { dpLearningPathForProblem, plainDPLessons, getProblemTechniqueIds, getTechniqueLesson, techniqueLearningPlan } from "@brainbuilder/courseware";
import { entriesForProblem } from "@brainbuilder/courseware/explorer";
import { algorithmLesson, algorithmsKit, explainer } from "@brainbuilder/courseware/kit";
import type { Language } from "@brainbuilder/courseware/runner";
import type { CodingProblem } from "@brainbuilder/learning-model";
import { Fragment } from "react";
import { RouteLink } from "../components/RouteLink";
import { Button } from "../design/components";
import { BlockView, CourseProvider, FigureView, Rich, termMap } from "../design/course";
import type { Navigate } from "../lib/navigation";
import { answerFor, shownValue } from "../workbench/work";

const words = termMap(algorithmsKit.terms), lessonAt = (id: string) => `/courses/algorithms-data-structures/lessons/${id}`;
export function TaskTab({ problem }: { problem: CodingProblem }) {
  return <><p>{problem.ask}</p>
    {problem.examples.map((example, i) => <div key={i} className="wb-example"><span><strong>In</strong> <code>{example.input.map(shownValue).join(" and ")}</code></span><span><strong>Out</strong> <code>{shownValue(example.output)}</code></span><p>{example.explanation}</p></div>)}
    <h3>Exactly what to return</h3><p>{problem.prompt}</p>
    <h3>The limits</h3><ul className="wb-list">{problem.constraints.map((one) => <li key={one}>{one}</li>)}</ul>
    <p>Keep the name <code>{problem.functionName}</code>, and hand the answer back with <code>return</code>.</p></>;
}
export function LearnTab({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const techniques = getProblemTechniqueIds(problem.id), plan = techniqueLearningPlan(problem.id), workshops = dpLearningPathForProblem(problem.id).map(({ id }) => plainDPLessons.find((one) => one.id === id)!), entries = entriesForProblem(problem.id);
  return <CourseProvider value={{ terms: words, onNavigate }}>
    {techniques.map((id) => { const short = explainer(id), technique = getTechniqueLesson(id); return <Fragment key={id}>
      <h2>{short?.title ?? technique?.title}</h2>
      <p>{short ? <Rich>{short.idea}</Rich> : technique?.recognition}</p>
      {short?.show && <BlockView block={short.show} />}
    </Fragment>; })}
    {entries.length > 0 && <><h3>Watch it in the explorer</h3><ul className="wb-links">{entries.map((entry) => <li key={entry.id}><RouteLink to={`/algorithms/${entry.id}`} onNavigate={onNavigate}><strong>{entry.title}</strong><span>{entry.idea}</span></RouteLink></li>)}</ul></>}
    {workshops.length > 0 && <section aria-label="Dynamic programming learning sequence"><h3>Workshops that build up to it</h3><ol className="wb-links">{workshops.map((lesson) => <li key={lesson.id}><RouteLink to={`/courses/dynamic-programming/lessons/${lesson.id}`} onNavigate={onNavigate}><strong>{lesson.title}</strong><span>{lesson.summary}</span></RouteLink></li>)}</ol></section>}
    <section aria-label="Lessons"><h3>Lessons, in order</h3><ol className="wb-links">{plan.map((lesson) => <li key={lesson.id}><RouteLink to={lessonAt(lesson.id)} onNavigate={onNavigate}><strong>{algorithmLesson(lesson.id)?.title ?? lesson.title}</strong><small>{algorithmLesson(lesson.id)?.minutes ?? lesson.estimatedMinutes} minutes</small></RouteLink></li>)}</ol></section>
  </CourseProvider>;
}
export function HintsTab({ problem, shown, onMore }: { problem: CodingProblem; shown: number; onMore: () => void }) {
  return <><p>{shown ? "Try that before you ask for the next." : "One at a time, and only if you want them."}</p>
    <ol className="wb-steps">{problem.hints.slice(0, shown).map((hint) => <li key={hint}>{hint}</li>)}</ol>
    <Button variant="secondary" disabled={shown >= problem.hints.length} onClick={onMore}>{shown >= problem.hints.length ? "That’s all of them" : shown ? "Another hint" : "Give me a hint"}</Button></>;
}
/** What this page doesn’t need, and a real compiler does. */
const leftOut: Partial<Record<Language, string>> = { java: "To run it anywhere else, put import java.util.*; at the top.", cpp: "To run it anywhere else, put the #include lines and using namespace std; at the top.", go: "To run it anywhere else, put the package and import lines at the top." };
export function AnswerTab({ problem, language, shown, onShow }: { problem: CodingProblem; language: Language; shown: boolean; onShow: () => void }) {
  if (!shown) return <><p>Looking doesn’t count as solving it, and it doesn’t count against you.</p><Button variant="secondary" onClick={onShow}><Key size={20} />Show me the answer</Button></>;
  return <><FigureView figure={{ kind: "code", label: "The answer", language, code: answerFor(problem, language).answer, frames: [{ lines: [] }] }} />
    {leftOut[language] && <p className="wb-small">{leftOut[language]}</p>}
    <h2>Why it works</h2><p>{problem.explanation}</p><ol className="wb-steps">{problem.walkthrough.map((step) => <li key={step}>{step}</li>)}</ol>
    <dl className="wb-example"><span><strong>Time</strong> {problem.complexity.time}</span><span><strong>Room</strong> {problem.complexity.space}</span></dl></>;
}
