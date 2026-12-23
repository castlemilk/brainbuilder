import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  Layers,
  ListChecks,
  Plus,
  Target,
  Trophy,
} from "../design/icons/glyphs";
import { learningRecord, microLessons, screenStates, type LearningHome } from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons, useLearningStore } from "../adaptive/store";
import { ScreenState, StateNotice } from "../states/ScreenState";
import { LearningArtwork } from "../components/LearningArtwork";
import { bitePath } from "../lib/topic-resources";
import { RecordLink, useRecordTime } from "./RecordPage";
import "./records.css";

type Props = {
  view: "progress" | "saved";
  course: { title: string; total: number; completed: number; href: string };
  feed?: LearningHome["feed"];
  paths?: LearningHome["paths"];
  onNavigate: (path: string) => void;
};

const progressTools = [
  { href: "/reviews", label: "Review queue", icon: BookOpenCheck },
  { href: "/study-plans", label: "Study plan", icon: ListChecks },
  { href: "/insights", label: "Insights", icon: ChartNoAxesCombined },
  { href: "/activity", label: "Activity", icon: CalendarDays },
  { href: "/goals", label: "Daily goals", icon: Target },
  { href: "/achievements", label: "Achievements", icon: Trophy },
];

const builtInIds = new Set(microLessons.map((lesson) => lesson.id));
const sessionPath = (id: string) => `/learn?lesson=${encodeURIComponent(id)}&start=1`;

function CustomPaths({ paths = [], onNavigate }: Pick<Props, "paths" | "onNavigate">) {
  return (
    <section className="records-paths" aria-labelledby="records-paths-heading">
      <h2 id="records-paths-heading">Custom paths</h2>
      <ul className="records-list">
        {paths.map(({ id, title, modules }) => {
          const completed = modules.filter((item) => item.status === "complete").length;
          const current =
            modules.find((item) => item.status === "current") ??
            modules.find((item) => item.status !== "complete");
          return (
            <li key={id}>
              <RecordLink
                href={`/topics/${encodeURIComponent(id)}`}
                onNavigate={onNavigate}
                className="records-row"
              >
                <span>
                  <strong>{title}</strong>
                  <small>
                    {completed} of {modules.length} modules complete ·{" "}
                    {current ? `Next is ${current.title}` : "Path complete"}
                  </small>
                </span>
                <ArrowRight size={20} aria-hidden="true" />
              </RecordLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CourseProgress({ course, onNavigate }: Pick<Props, "course" | "onNavigate">) {
  return (
    <section>
      <h2>Course progress</h2>
      <RecordLink href={course.href} onNavigate={onNavigate} className="records-row">
        <span className="records-icon">
          <Layers size={24} aria-hidden="true" />
        </span>
        <span>
          <strong>{course.title}</strong>
          <small>
            {course.completed} of {course.total} lessons complete
          </small>
        </span>
        <ArrowRight size={20} aria-hidden="true" />
      </RecordLink>
      <progress
        className="record-meter"
        value={course.completed}
        max={course.total}
        aria-label={`${course.title} lessons complete`}
      />
      {course.completed === course.total && <p className="records-note">Course complete.</p>}
    </section>
  );
}

function ProgressTools({ onNavigate }: Pick<Props, "onNavigate">) {
  return (
    <nav className="records-tools" aria-label="Learning tools">
      <h2>Learning tools</h2>
      {progressTools.map(({ href, label, icon: Icon }) => (
        <RecordLink key={href} className="records-tool" href={href} onNavigate={onNavigate}>
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </RecordLink>
      ))}
    </nav>
  );
}

export function LearningRecords({ view, course, feed = [], paths = [], onNavigate }: Props) {
  const { state, lessons, savedLessonIds, unavailable, storageNotice } = useLearningStore();
  const [notice, setNotice] = useState("");
  const now = useRecordTime();
  const record = learningRecord(lessons, state, now);
  const savedIds = new Set(savedLessonIds);
  const saved = [
    ...lessons
      .filter((lesson) => savedIds.has(lesson.id))
      .map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        detail: lesson.subject + " · Open session",
        href: sessionPath(lesson.id),
      })),
    ...feed
      .filter((bite) => savedIds.has(bite.id))
      .map((bite) => ({
        id: bite.id,
        title: bite.title,
        detail: bite.topic + " · Open lesson",
        href: bitePath(bite.id, bite.id.startsWith("custom-") ? bite.modes[0] : "visual"),
      })),
  ];
  const custom = lessons.filter((lesson) => !builtInIds.has(lesson.id));
  const progress = view === "progress";
  const hasRows = (progress ? record.practiced.length : saved.length) > 0;
  const failed = !hasRows && unavailable[view];
  const exploreLabel = progress ? "Start a session" : "Explore lessons";
  const help = { label: "Open Help", href: "/help/your-data", onAction: () => onNavigate("/help/your-data") };
  const list = useRef<HTMLUListElement>(null);
  const savedPanel = useRef<HTMLDivElement>(null);

  const removedIndex = useRef<number | null>(null);

  // Keep keyboard focus in the list, away from the next Remove button.
  useLayoutEffect(() => {
    const index = removedIndex.current;
    if (index === null) return;
    removedIndex.current = null;
    const remaining = list.current?.querySelectorAll("a");
    const target = remaining?.[index] ?? remaining?.[index - 1] ?? savedPanel.current?.querySelector("a");
    target?.focus();
  }, [savedLessonIds]);

  function remove(id: string, index: number) {
    removedIndex.current = index;
    const persisted = setSavedLessons(getSavedLessons().filter((value) => value !== id));
    setNotice(
      persisted
        ? "Removed from Saved learning."
        : "Removed for this visit. This browser could not save the change.",
    );
  }

  return (
    <section className="bb-page record-page learning-records">
      <h1>{progress ? "Progress" : "Saved"}</h1>
      <div className="records-layout">
        <div className="records-main" ref={savedPanel}>
          {paths.length > 0 && <CustomPaths paths={paths} onNavigate={onNavigate} />}
          {failed ? (
            <ScreenState kind="error" {...screenStates.recordsUnavailable} action={help} />
          ) : !hasRows && paths.length > 0 ? (
            <RecordLink href="/learn" className="bb-text-action" onNavigate={onNavigate}>
              {exploreLabel}
              <ArrowRight size={18} aria-hidden="true" />
            </RecordLink>
          ) : !hasRows ? (
            <ScreenState
              kind="empty"
              title={progress ? "No practice yet" : screenStates.savedEmpty.title}
              description={
                progress ? screenStates.progressEmpty.description : screenStates.savedEmpty.description
              }
              action={{
                label: exploreLabel,
                href: "/learn",
                onAction: () => onNavigate("/learn"),
              }}
            >
              <LearningArtwork art={progress ? "growing-understanding" : "saved-library"} className="records-art" priority />
            </ScreenState>
          ) : progress ? (
            <>
              <h2>Practice &amp; review</h2>
              <p className="records-summary">
                {record.completedSessions} {record.completedSessions === 1 ? "session" : "sessions"} finished ·{" "}
                {record.practiced.length} {record.practiced.length === 1 ? "idea" : "ideas"} practiced ·{" "}
                {record.dueCount} ready to review
              </p>
              <ul className="records-list">
                {record.practiced.map(({ lesson, progress, due }) => (
                  <li key={lesson.id}>
                    <RecordLink href={sessionPath(lesson.id)} onNavigate={onNavigate} className="records-row">
                      <span>
                        <strong>{lesson.title}</strong>
                        <small>
                          {progress.attempts} {progress.attempts === 1 ? "practice" : "practices"} ·{" "}
                          {due ? "Review ready" : `Review ${new Date(progress.dueAt).toLocaleDateString()}`}
                        </small>
                      </span>
                      <ArrowRight size={20} aria-hidden="true" />
                    </RecordLink>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2>
                {saved.length} saved {saved.length === 1 ? "idea" : "ideas"}
              </h2>
              <ul className="records-list" ref={list}>
                {saved.map((idea, index) => (
                  <li key={idea.href} className="records-saved-item">
                    <RecordLink href={idea.href} onNavigate={onNavigate} className="records-row">
                      <Bookmark size={22} aria-hidden="true" />
                      <span>
                        <strong>{idea.title}</strong>
                        <small>{idea.detail}</small>
                      </span>
                      <ArrowRight size={20} aria-hidden="true" />
                    </RecordLink>
                    <button
                      type="button"
                      className="records-remove"
                      onClick={() => remove(idea.id, index)}
                      aria-label={`Remove ${idea.title} from Saved`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {!progress && notice && <StateNotice>{notice}</StateNotice>}
          {storageNotice && !failed && (
            <StateNotice title="Saved learning" error action={help}>
              {storageNotice}
            </StateNotice>
          )}
        </div>
        <aside className="records-support" aria-label={progress ? "Course progress" : "Your material"}>
          {progress ? (
            <>
              <CourseProgress course={course} onNavigate={onNavigate} />
              <ProgressTools onNavigate={onNavigate} />
            </>
          ) : (
            <>
              {custom.length > 0 && (
                <>
                  <h2>Your material</h2>
                  <ul className="records-list">
                    {custom.map((lesson) => (
                      <li key={lesson.id}>
                        <RecordLink href={sessionPath(lesson.id)} onNavigate={onNavigate} className="records-row">
                          <span>
                            <strong>{lesson.title}</strong>
                            <small>{lesson.subject} · Imported material</small>
                          </span>
                          <ArrowRight size={20} aria-hidden="true" />
                        </RecordLink>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <RecordLink href="/learn?view=material" onNavigate={onNavigate} className="records-row">
                <span className="records-icon">
                  <Plus size={24} aria-hidden="true" />
                </span>
                <strong>Import lessons</strong>
                <ArrowRight size={20} aria-hidden="true" />
              </RecordLink>
            </>
          )}
        </aside>
      </div>
      <p className="bb-local-note">Records and saved ideas stay on this device.</p>
    </section>
  );
}
