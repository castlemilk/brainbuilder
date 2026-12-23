import type { Course } from "@brainbuilder/courseware";
import { bitePath, biteSummary, topicResources } from "../lib/topic-resources";
import {
  artworkForSubject,
  browsePathSummary,
  type LearningHome,
  type LearningMode,
} from "@brainbuilder/learning-model";
import { ArrowRight, Check } from "../design/icons/glyphs";
import { useRef, useState } from "react";
import { ActionLink, ChoiceGroup } from "../design/components";
import { slugify } from "../lib/custom-learning";
import { lessonModes } from "../lib/lesson-modes";
import type { Navigate } from "../lib/navigation";
import { LearningArtwork } from "./LearningArtwork";
import "./learning-detail.css";

type Path = LearningHome["paths"][number];
type TopicProps = { course: Course; home: LearningHome; topicId: string; onNavigate: Navigate };

export function TopicPage({ course, home, topicId, onNavigate }: TopicProps) {
  const path =
    home.paths.find((item) => item.id === topicId) ?? home.paths.find((item) => slugify(item.title) === topicId);
  if (!path) {
    return (
      <section className="lesson-detail">
        <h1>Topic not found</h1>
        <p>It may have moved. Have a look through every course.</p>
        <ActionLink href="/browse" onNavigate={onNavigate}>
          Browse learning
        </ActionLink>
      </section>
    );
  }
  return <TopicPath course={course} key={path.id} path={path} home={home} onNavigate={onNavigate} />;
}

function TopicPath({ path, home, course, onNavigate }: Omit<TopicProps, "topicId"> & { path: Path }) {
  const [moduleId, setModuleId] = useState<string>();
  const [selectedMode, setMode] = useState<LearningMode>();
  const preview = useRef<HTMLElement>(null);
  // Only custom paths track the learner’s work. Catalogue module statuses are sample data.
  const custom = path.id.startsWith("custom-");
  const activeModule =
    path.modules.find((item) => item.id === moduleId) ??
    (custom ? path.modules.find((item) => item.status === "current") : undefined) ??
    path.modules[0];
  const { bite, lesson, lab, preferredMode } = topicResources(home, course, path.id, activeModule?.id);
  const mode = selectedMode ?? preferredMode ?? "visual";
  const href = bite ? bitePath(bite.id, mode) : lesson ? `/courses/${course.id}/lessons/${lesson.id}` : undefined;
  return (
    <section className="lesson-detail">
      <header className="topic-summary">
        <LearningArtwork art={artworkForSubject(path.title)} variant="header" priority />
        <div>
          <h1>{path.title}</h1>
          <p>{custom ? path.subtitle : browsePathSummary(path)}</p>
          {custom && <p>These are prompts to work through with your own book or notes. They don’t teach the subject.</p>}
          {custom && (
            <div className="topic-completion">
              <progress value={path.progress} max={1} aria-label="Path progress" />
              {Math.round(path.progress * 100)}% complete
            </div>
          )}
        </div>
      </header>
      <div className="topic-grid">
        <section className="topic-list">
          <h2>Modules</h2>
          <ol>
            {path.modules.map((module, index) => (
              <li key={module.id}>
                <button
                  type="button"
                  aria-label={`${module.title} module`}
                  aria-pressed={activeModule?.id === module.id}
                  aria-describedby={custom ? `module-status-${index}` : undefined}
                  aria-controls="module-preview"
                  onClick={(event) => {
                    setModuleId(module.id);
                    // Stacked layouts put the lesson actions below the entire module list.
                    const panel = preview.current;
                    if (
                      panel &&
                      panel.getBoundingClientRect().top >= event.currentTarget.getBoundingClientRect().bottom
                    ) {
                      panel.focus({ preventScroll: true });
                      panel.scrollIntoView?.({ block: "start" });
                    }
                  }}
                >
                  <span aria-hidden="true">
                    {custom && module.status === "complete" ? <Check size={18} /> : index + 1}
                  </span>
                  <span>
                    <strong>{module.title}</strong>
                    {custom && (
                      <small id={`module-status-${index}`}>
                        {module.status === "locked"
                          ? "Not started"
                          : module.status === "current"
                            ? "Up next"
                            : "Complete"}
                      </small>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
        <section
          ref={preview}
          id="module-preview"
          tabIndex={-1}
          className="lesson-box topic-preview"
          aria-labelledby="module-name"
        >
          <h2 id="module-name" aria-live="polite">
            {activeModule?.title ?? path.title}
          </h2>
          {bite ? (
            <>
              <p>{biteSummary(bite)}</p>
              <span className="lesson-label">Lesson mode</span>
              <ChoiceGroup label="Lesson mode" choices={lessonModes} value={mode} onChange={setMode} />
            </>
          ) : lesson ? (
            <p>{lesson.summary}</p>
          ) : (
            <p>No micro lesson is available for this module yet.</p>
          )}
          <div className="lesson-actions">
            {href && (
              <ActionLink href={href} onNavigate={onNavigate}>
                Open micro lesson <ArrowRight size={18} aria-hidden="true" />
              </ActionLink>
            )}
            {lab && (
              <ActionLink
                variant="secondary"
                href={`/play?lab=${encodeURIComponent(lab.id)}`}
                onNavigate={onNavigate}
              >
                Practice {lab.title}
              </ActionLink>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
