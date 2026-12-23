import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, Plus } from "../design/icons/glyphs";
import { microLessons, screenStates, type LearningHome } from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons, useLearningStore } from "../adaptive/store";
import { ScreenState, StateNotice } from "../states/ScreenState";
import { LearningArtwork } from "../components/LearningArtwork";
import { bitePath } from "../lib/topic-resources";
import { RecordLink } from "./RecordPage";
import "./records.css";

type Props = {
  feed?: LearningHome["feed"];
  paths?: LearningHome["paths"];
  onNavigate: (path: string) => void;
};

const builtInIds = new Set(microLessons.map((lesson) => lesson.id));
const sessionPath = (id: string) => `/learn?lesson=${encodeURIComponent(id)}&start=1`;

export function CustomPaths({ paths = [], onNavigate }: Pick<Props, "paths" | "onNavigate">) {
  return (
    <section className="records-paths" aria-labelledby="records-paths-heading">
      <h2 id="records-paths-heading">Paths you made</h2>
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

/** Things kept for later. What's been finished is on Progress. */
export function LearningRecords({ feed = [], paths = [], onNavigate }: Props) {
  const { lessons, savedLessonIds, unavailable, storageNotice } = useLearningStore();
  const [notice, setNotice] = useState("");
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
  const hasRows = saved.length > 0;
  const failed = !hasRows && unavailable.saved;
  const exploreLabel = "Explore lessons";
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
      <h1>Saved</h1>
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
              title={screenStates.savedEmpty.title}
              description={screenStates.savedEmpty.description}
              action={{
                label: exploreLabel,
                href: "/learn",
                onAction: () => onNavigate("/learn"),
              }}
            >
              <LearningArtwork art="saved-library" className="records-art" priority />
            </ScreenState>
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
          {notice && <StateNotice>{notice}</StateNotice>}
          {storageNotice && !failed && (
            <StateNotice title="Saved learning" error action={help}>
              {storageNotice}
            </StateNotice>
          )}
        </div>
        <aside className="records-support" aria-label="Your material">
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
        </aside>
      </div>
      <p className="bb-local-note">Saved ideas stay on this device.</p>
    </section>
  );
}
