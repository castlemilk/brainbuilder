import { useLayoutEffect, useRef } from "react";
import { ArrowRight, Bookmark, Check, Code2, FlaskConical, GraduationCap, Search, Target, Telescope } from "../design/icons/glyphs";
import { algorithmChapters } from "@brainbuilder/courseware/kit";
import { codingProblems, codingVideoForProblem } from "@brainbuilder/learning-model";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { TopicIcon } from "../design/icons";
import { problemsForChapter } from "../paths/problems";
import type { PracticeProgress } from "./storage";
import "../design/course/course.css";
import "../paths/course-map.css";

export const initialLibrary = { query: "", difficulty: "Any", status: "All" };
const filters = [
  { key: "difficulty", label: "How hard", choices: ["Any", "Easy", "Medium", "Hard", "Very hard"] },
  { key: "status", label: "Show", choices: ["All", "To do", "Solved", "Saved"] },
] as const;

/** Each problem once, under the first chapter that teaches it. */
const shelved = new Set<string>();
const chapters = algorithmChapters.map((chapter) => ({ ...chapter, problems: problemsForChapter(chapter).filter((problem) => !shelved.has(problem.id) && shelved.add(problem.id)) })).filter((chapter) => chapter.problems.length > 0);

type LibraryProps = {
  courseId: string;
  progress: PracticeProgress;
  state: typeof initialLibrary;
  onChange: (state: typeof initialLibrary) => void;
  onNavigate: (path: string) => void;
  onBookmark: (id: string) => void;
};

export function ProblemLibrary({ courseId, progress, state, onChange, onNavigate, onBookmark }: LibraryProps) {
  const { query, difficulty, status } = state, term = query.trim().toLowerCase(), search = useRef<HTMLInputElement>(null);
  const solved = (id: string) => Boolean(progress.solved[id]);
  const narrowed = Boolean(term) || filters.some(({ key }) => state[key] !== initialLibrary[key]);
  const shown = chapters.map((chapter) => ({ ...chapter, found: chapter.problems.filter((problem) =>
    (difficulty === "Any" || problem.difficulty === difficulty) &&
    (status === "All" || (status === "Solved" ? solved(problem.id) : status === "Saved" ? progress.bookmarks.includes(problem.id) : !solved(problem.id))) &&
    `${problem.title} ${problem.ask} ${problem.category} ${problem.summary} ${chapter.title}`.toLowerCase().includes(term)) })).filter((chapter) => chapter.found.length > 0);
  const next = chapters.flatMap((chapter) => chapter.problems).find((problem) => !solved(problem.id));
  const done = codingProblems.filter((problem) => solved(problem.id)).length, found = shown.reduce((all, chapter) => all + chapter.found.length, 0);
  useLayoutEffect(() => { document.title = "Problems to solve — Brainbuilder"; }, []);

  return <section className="ck-course practice-library" aria-label="Problems to solve">
    <header className="practice-head">
      <h1>Problems to solve</h1>
      <p>Write some code and watch it run. {done ? `You’ve solved ${done} of ${codingProblems.length}.` : `There are ${codingProblems.length}, in the order the course teaches them.`}</p>
      {next && <ActionLink href={`/practice/${next.id}`} onNavigate={onNavigate}>{done ? "Try the next one" : "Try the first one"}<ArrowRight size={20} aria-hidden="true" /></ActionLink>}
    </header>
    <div className="practice-tools">
      <label className="practice-search"><strong>Find a problem</strong><span><Search size={20} aria-hidden="true" /><input ref={search} value={query} onChange={(event) => onChange({ ...state, query: event.target.value })} placeholder="A name or an idea" /></span></label>
      {filters.map(({ key, label, choices }) => <div key={key} className="practice-narrow"><strong id={`practice-${key}`}>{label}</strong><fieldset className="st-speed" aria-labelledby={`practice-${key}`}>{choices.map((choice) => <label key={choice}><input type="radio" name={`practice-${key}`} checked={state[key] === choice} onChange={() => onChange({ ...state, [key]: choice })} /><span>{choice}</span></label>)}</fieldset></div>)}
    </div>
    <p className="practice-found" role="status">{narrowed && (found ? `${found} ${found === 1 ? "problem fits" : "problems fit"}.` : "Nothing fits that.")}{narrowed && <Button variant="quiet" onClick={() => { onChange(initialLibrary); search.current?.focus(); }}>Show them all</Button>}</p>
    <div className="cm-chapters">
      {shown.map((chapter) => { const ready = chapter.problems.filter((problem) => solved(problem.id)).length;
        return <details key={`${chapter.id}${narrowed}`} className="cm-chapter" open={narrowed || chapter.problems.some((problem) => problem.id === next?.id)}>
          <summary><TopicIcon id={chapter.id} size={84} /><span className="cm-words"><strong>{chapter.title}</strong><span>{chapter.promise}</span></span>
            <span className="cm-count"><span className="cm-marbles" aria-hidden="true">{chapter.problems.map((problem) => <i key={problem.id} data-done={solved(problem.id) || undefined} data-next={problem.id === next?.id || undefined} />)}</span><small>{ready ? `${ready} of ${chapter.problems.length} solved` : `${chapter.problems.length} ${chapter.problems.length === 1 ? "problem" : "problems"}`}</small></span></summary>
          <ol>{chapter.found.map((problem) => { const saved = progress.bookmarks.includes(problem.id);
            return <li key={problem.id} className="practice-row" data-done={solved(problem.id) || undefined} data-next={problem.id === next?.id || undefined}>
              <RouteLink to={`/practice/${problem.id}`} onNavigate={onNavigate}><i aria-hidden="true">{solved(problem.id) && <Check size={16} strokeWidth={4} />}</i><span><strong>{problem.title}</strong><span>{problem.ask}</span><small>{solved(problem.id) ? "Solved" : problem.difficulty}{codingVideoForProblem(problem.id) && ". Has a video"}</small></span></RouteLink>
              <button type="button" className="practice-save" aria-label={`${saved ? "Unsave" : "Save"} ${problem.title}`} aria-pressed={saved} onClick={() => onBookmark(problem.id)}><Bookmark size={22} fill={saved ? "var(--bb-bench-flow)" : "none"} aria-hidden="true" /></button>
            </li>; })}</ol>
        </details>; })}
    </div>
    <section className="cm-more" aria-labelledby="practice-more"><h2 id="practice-more">Not ready to write one yet?</h2>
      <RouteLink to="/courses/coding-interviews" onNavigate={onNavigate}><Target size={26} /><strong>Coding interviews</strong><span>Spot the approach, then write it with less help each time.</span></RouteLink>
      <RouteLink to="/algorithms" onNavigate={onNavigate}><Telescope size={26} /><strong>Algorithm explorer</strong><span>Watch one work on your own numbers first.</span></RouteLink>
      <RouteLink to="/workspace" onNavigate={onNavigate}><Code2 size={26} /><strong>An empty workspace</strong><span>Write anything you like. Nothing’s marked.</span></RouteLink>
      <RouteLink to={`/courses/${courseId}`} onNavigate={onNavigate}><GraduationCap size={26} /><strong>The course</strong><span>Learn the ideas one at a time.</span></RouteLink>
      <RouteLink to="/courses/dynamic-programming" onNavigate={onNavigate}><FlaskConical size={26} /><strong>Dynamic programming workshops</strong><span>A course of its own, for the hardest ones here.</span></RouteLink>
    </section>
  </section>;
}
