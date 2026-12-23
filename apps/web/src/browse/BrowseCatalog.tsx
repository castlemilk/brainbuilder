import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown, ChevronRight, FlaskConical, GraduationCap, Route } from "../design/icons/glyphs";
import { dynamicProgrammingLessons } from "@brainbuilder/courseware";
import { kitCourses } from "@brainbuilder/courseware/kit";
import {
  buildBrowseCatalog,
  browseActionLabel,
  browseKindLabel,
  browseKinds,
  emptyBrowseState,
  learnerObjectives,
  screenStates,
  searchBrowseCatalog,
  type BrowseState,
  type BrowseCourse,
  type BrowseItem,
  type LearningHome,
  type LearnerProfile,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { Button, ChoiceGroup, SearchField } from "../design/components";
import { followLink } from "../lib/navigation";
import { ScreenState, StateNotice } from "../states/ScreenState";
import { browseLessonPath } from "./location";
import "./browse.css";

const types = browseKinds.map(({ id, label }) => ({ value: id, label }));
const kitItems: BrowseItem[] = kitCourses.flatMap((course) => [
  { id: course.id, title: course.title, summary: course.promise, subject: course.subject, kind: "course" as const, keywords: course.terms.map((term) => term.word).join(" "), path: `/courses/${course.id}` },
  ...course.lessons.map((lesson) => ({ id: `${course.id}/${lesson.id}`, courseId: course.id, title: lesson.title, summary: lesson.promise, subject: course.subject, kind: "lesson" as const, keywords: course.title, path: `/courses/${course.id}/lessons/${lesson.id}` })),
]);
const resultIcons = { course: GraduationCap, path: Route, lesson: BookOpen, lab: FlaskConical };
const pageSize = emptyBrowseState().limit;

type BrowseProps = {
  home: LearningHome;
  course: BrowseCourse;
  profile: LearnerProfile | null;
  state: BrowseState;
  onChange: (state: BrowseState) => void;
  onNavigate: (path: string) => void;
  children: ReactNode;
};

function SubjectFilter({
  subjects,
  value,
  onChange,
}: {
  subjects: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="browse-filter"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      <button ref={trigger} aria-expanded={open} aria-controls="browse-subjects" onClick={() => setOpen(!open)}>
        Subjects: {value || "All"} <ChevronDown size={18} aria-hidden="true" />
      </button>
      <fieldset
        id="browse-subjects"
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            close();
          }
        }}
      >
        <legend>Filter by subject</legend>
        <div className="browse-subjects">
          {["", ...subjects].map((subject) => (
            <label key={subject}>
              <input
                type="radio"
                name="subject"
                checked={value === subject}
                onChange={() => onChange(subject)}
                onClick={(event) => {
                  if (event.detail > 0) close();
                }}
              />
              {subject || "All subjects"}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function BrowseResult({
  item,
  state,
  onNavigate,
}: Pick<BrowseProps, "onNavigate" | "state"> & { item: BrowseItem }) {
  const href = item.kind === "lesson" && !item.courseId ? browseLessonPath(item.path, state) : item.path;
  const Icon = resultIcons[item.kind];
  return (
    <li>
      <a href={href} aria-label={browseActionLabel(item)} onClick={(event) => followLink(event, onNavigate)}>
        <Icon aria-hidden="true" size={24} />
        <div>
          <h3>{item.title}</h3>
          <small>
            {browseKindLabel(item.kind)} · {item.kind === "path" ? item.summary : item.subject}
          </small>
        </div>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    </li>
  );
}

export function BrowseCatalog({
  home,
  course,
  profile,
  state: requested,
  onChange,
  onNavigate,
  children,
}: BrowseProps) {
  const { lessons, storageNotice } = useLearningStore();
  const items = useMemo(
    () => [...kitItems.filter((item) => item.kind === "course"), ...buildBrowseCatalog(home, course, lessons, dynamicProgrammingLessons), ...kitItems.filter((item) => item.kind === "lesson")],
    [home, course, lessons],
  );
  const subjects = useMemo(() => [...new Set(items.map((item) => item.subject))].sort(), [items]);
  // A saved link can refer to a subject that isn't present on this device.
  const state = useMemo(
    () =>
      requested.subject && !subjects.includes(requested.subject) ? { ...requested, subject: "" } : requested,
    [requested, subjects],
  );
  const results = useMemo(() => searchBrowseCatalog(items, state), [items, state]);
  const input = useRef<HTMLInputElement>(null);
  const resultsList = useRef<HTMLUListElement>(null);
  const nextResult = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (nextResult.current === null) return;
    resultsList.current?.children[nextResult.current]?.querySelector("a")?.focus();
    nextResult.current = null;
  }, [state.limit]);
  function showMore() {
    nextResult.current = state.limit;
    onChange({ ...state, limit: state.limit + pageSize });
  }
  const change = (patch: Partial<BrowseState>) => onChange({ ...state, ...patch, limit: pageSize });
  const reset = () => {
    onChange(emptyBrowseState());
    input.current?.focus();
  };
  const active = !!state.query || state.kind !== "all" || !!state.subject;
  const goals = profile && learnerObjectives.filter((goal) => profile.objectiveIds.includes(goal.id));
  return (
    <section className="browse-page">
      <h1>Browse</h1>
      <div className="browse-controls">
        <SearchField
          id="catalog-search"
          inputRef={input}
          label="Search all learning"
          clearLabel="Clear search"
          value={state.query}
          onChange={(query) => change({ query })}
          placeholder="Title, topic or skill"
          aria-controls="browse-results"
          enterKeyHint="search"
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing || !results.length) return;
            event.preventDefault();
            resultsList.current?.querySelector("a")?.focus();
          }}
        />
        <ChoiceGroup
          label="Result type"
          choices={types}
          value={state.kind}
          onChange={(kind) => change({ kind })}
        />
        <div className="browse-tools">
          <SubjectFilter subjects={subjects} value={state.subject} onChange={(subject) => change({ subject })} />
          <details className="browse-builder">
            <summary>
              Build a custom path <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {children}
          </details>
          {profile && goals?.length ? (
            <details className="browse-goals">
              <summary>
                Learning plan for {profile.name} <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p>{goals.map((goal) => goal.label).join(" · ")}</p>
            </details>
          ) : null}
        </div>
      </div>
      {storageNotice && (
        <StateNotice
          title="Saved learning"
          error
          action={{
            label: "Open Help",
            href: "/help/your-data",
            onAction: () => onNavigate("/help/your-data"),
          }}
        >
          {storageNotice}
        </StateNotice>
      )}
      <section id="browse-results" aria-labelledby="browse-results-heading">
        <div className="browse-result-heading">
          <div role="status">
            <h2 id="browse-results-heading">
              {results.length} {results.length === 1 ? "result" : "results"}
              {state.query.trim() && ` for “${state.query.trim()}”`}
            </h2>
          </div>
          {active && (
            <Button variant="quiet" onClick={reset}>
              Clear filters
            </Button>
          )}
        </div>
        {!results.length ? (
          <ScreenState
            kind="empty"
            {...screenStates.browseEmpty}
            headingLevel={3}
            action={{ label: "Show all learning", onAction: reset }}
          />
        ) : (
          <ul className="browse-results" ref={resultsList}>
            {results.slice(0, state.limit).map((item) => (
              <BrowseResult key={`${item.kind}:${item.path}`} item={item} state={state} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
        {results.length > state.limit && (
          <Button className="browse-more" onClick={showMore}>
            Show more results
          </Button>
        )}
      </section>
    </section>
  );
}
