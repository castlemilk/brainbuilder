import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, Check, Search } from "lucide-react";
import { codingCategories, codingProblems } from "@brainbuilder/learning-model";
import { DynamicProgrammingLaunch } from "../dp/DPLaunch";
import type { PracticeProgress } from "./storage";

const pageSize = 12;
export const initialLibrary = {
  query: "",
  category: "All topics",
  difficulty: "All levels",
  status: "All exercises",
  limit: pageSize,
};

const filters = [
  { key: "category", label: "Topic", choices: codingCategories },
  { key: "difficulty", label: "Difficulty", choices: ["Easy", "Medium", "Hard"] },
  { key: "status", label: "Progress", choices: ["Unsolved", "Solved", "Saved"] },
] as const;

type LibraryProps = {
  courseId: string;
  progress: PracticeProgress;
  state: typeof initialLibrary;
  onChange: (state: typeof initialLibrary) => void;
  onNavigate: (path: string) => void;
  onBookmark: (id: string) => void;
};

export function ProblemLibrary({ courseId, progress, state, onChange, onNavigate, onBookmark }: LibraryProps) {
  const { query, category, difficulty, status, limit } = state;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const firstNewExercise = useRef<HTMLButtonElement>(null);
  const showMore = useRef(false);
  const term = query.trim().toLowerCase();
  const active = filters.filter(({ key }) => state[key] !== initialLibrary[key]);
  const filtered = codingProblems.filter((problem) => {
    if (category !== initialLibrary.category && problem.category !== category) return false;
    if (difficulty !== initialLibrary.difficulty && problem.difficulty !== difficulty) return false;
    if (status === "Solved" && !progress.solved[problem.id]) return false;
    if (status === "Unsolved" && progress.solved[problem.id]) return false;
    if (status === "Saved" && !progress.bookmarks.includes(problem.id)) return false;
    return `${problem.title} ${problem.category} ${problem.summary}`.toLowerCase().includes(term);
  });
  const next = codingProblems.find((problem) => !progress.solved[problem.id]);
  const solvedCount = Object.keys(progress.solved).length;

  useLayoutEffect(() => {
    if (showMore.current) firstNewExercise.current?.focus();
    showMore.current = false;
  }, [limit]);

  return (
    <section className="practice-library" aria-label="Coding practice library">
      <header className="practice-library-header">
        <div>
          <h1>Coding practice</h1>
          <p>
            {solvedCount} of {codingProblems.length} solved on this device
          </p>
        </div>
        {next && (
          <button className="practice-primary" onClick={() => onNavigate(`/practice/${next.id}`)}>
            {solvedCount ? "Continue practice" : "Start practice"} <ArrowRight size={17} aria-hidden="true" />
          </button>
        )}
      </header>
      <div className="practice-search-tools">
        <label className="practice-search">
          <strong>Search exercises</strong>
          <span>
            <Search size={18} aria-hidden="true" />
            <input
              ref={search}
              value={query}
              onChange={(event) => onChange({ ...state, query: event.target.value, limit: pageSize })}
              placeholder="Title or concept"
            />
          </span>
        </label>
        <button
          className="practice-secondary"
          aria-expanded={filtersOpen}
          aria-controls="practice-library-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          Filters
        </button>
      </div>
      <div className="practice-filters" id="practice-library-filters" hidden={!filtersOpen}>
        {filters.map(({ key, label, choices }) => (
          <label key={key}>
            <span>{label}</span>
            <select
              value={state[key]}
              onChange={(event) => onChange({ ...state, [key]: event.target.value, limit: pageSize })}
            >
              <option>{initialLibrary[key]}</option>
              {choices.map((choice) => (
                <option key={choice}>{choice}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="practice-result-summary">
        <p className="practice-result-count" role="status">
          {filtered.length} {filtered.length === 1 ? "exercise" : "exercises"}
          {active.map(({ key }) => ` · ${state[key]}`)}
        </p>
        {(query || active.length > 0) && (
          <button
            className="practice-back"
            onClick={() => {
              onChange(initialLibrary);
              search.current?.focus();
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <ul className="practice-problem-list">
        {filtered.slice(0, limit).map((problem, index) => {
          const saved = progress.bookmarks.includes(problem.id);
          const solved = Boolean(progress.solved[problem.id]);
          const detailId = `exercise-${problem.id}`;
          return (
            <li key={problem.id} className="practice-problem-row">
              <button
                ref={index === limit - pageSize ? firstNewExercise : undefined}
                className="practice-problem-open"
                aria-label={`Open ${problem.title}`}
                aria-describedby={detailId}
                onClick={() => onNavigate(`/practice/${problem.id}`)}
              >
                <strong>{problem.title}</strong>
                <span id={detailId}>
                  {solved && (
                    <span className="practice-completed">
                      <Check size={16} aria-hidden="true" /> Solved ·{" "}
                    </span>
                  )}
                  {problem.category} · {problem.difficulty}
                </span>
              </button>
              <button
                className="practice-icon-button"
                aria-label={`${saved ? "Unsave" : "Save"} ${problem.title}`}
                aria-pressed={saved}
                onClick={() => onBookmark(problem.id)}
              >
                <Bookmark size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {filtered.length > limit && (
        <button
          className="practice-back"
          onClick={() => {
            showMore.current = true;
            onChange({ ...state, limit: limit + pageSize });
          }}
        >
          Show more exercises
        </button>
      )}
      {!filtered.length && (
        <div className="practice-empty">
          <h2>No matching exercises</h2>
          <p>Try another search or clear the filters.</p>
        </div>
      )}
      <div className="practice-support">
        <section className="practice-technique-intro" aria-label="Learn algorithms and data structures">
          <div>
            <h2>Learn the techniques</h2>
            <p>Compare worked solutions in JavaScript and Python.</p>
          </div>
          <button className="practice-secondary" onClick={() => onNavigate(`/courses/${courseId}`)}>
            Explore the learning path <ArrowRight size={17} aria-hidden="true" />
          </button>
        </section>
        <DynamicProgrammingLaunch onNavigate={onNavigate} />
      </div>
    </section>
  );
}
