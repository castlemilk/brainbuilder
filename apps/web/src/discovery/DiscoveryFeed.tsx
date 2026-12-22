import { feedLessonPath } from "./lesson-origin";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  ArrowLeft,
  SlidersHorizontal,
  Ellipsis,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  X,
} from "lucide-react";
import { kitCourses } from "@brainbuilder/courseware/kit";
import { CoursePicture } from "../design/course";
import { buildAlgorithmsDataStructuresCourse, type Course } from "@brainbuilder/courseware";
import {
  forYouSession,
  feedFeedback,
  feedSeen,
  type FeedProfile,
  type AdaptiveState,
  type StreamFormat,
  longCourseStream,
  microStreamCourses,
  streamFormats,
  streamIdeas,
  lessonFormats,
  labForLesson,
  labDetails,
  type StreamCourse,
  type StreamEntry,
  type StreamLesson,
  type LearningSlide,
} from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { useLearningStore } from "../adaptive/store";
import { MicroGamePlayer } from "../adaptive/AdaptiveLearning";
import { StoryPlayer } from "./StoryPlayer";
import { InterestPicker, useFeedProfile, type SaveProfile } from "./ForYouPreferences";
import { dealTrayAgain } from "../tray/store";
import { TrayPage } from "../tray/TrayPage";
import "./discovery.css";
import { ActionLink, ChoiceGroup } from "../design/components";
import { useCarousel } from "./useCarousel";
type Personalization = {
  profile: FeedProfile;
  state: AdaptiveState;
  save: SaveProfile;
};
export function DiscoveryFeed({
  course: catalogueCourse,
  onNavigate,
}: {
  onNavigate: (path: string) => void;
  course?: Course;
}) {
  const { lessons, state } = useLearningStore();
  const feed = useFeedProfile();
  const { profile, save, notice } = feed;
  // The shell handles sidebar links and Back. In-page filters replace the
  // current URL without a popstate event, so refresh this view on replacement.
  const query = new URLSearchParams(window.location.search);
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  function show(filters: Record<string, string> = {}) {
    const next = new URLSearchParams(filters);
    window.history.replaceState(window.history.state, "", next.size ? `/feed?${next}` : "/feed");
    refresh();
  }
  const courseUnits = useMemo(
    () => longCourseStream(catalogueCourse ?? buildAlgorithmsDataStructuresCourse(), "Software engineering"),
    [catalogueCourse],
  );
  const courses = useMemo(() => [...microStreamCourses(lessons), ...courseUnits], [lessons, courseUnits]);
  const subjects = useMemo(
    () => [...new Set(courses.flatMap((course) => course.lessons.map((lesson) => lesson.subject)))],
    [courses],
  );
  const catalogue = query.get("view") === "courses";
  const course = catalogue ? undefined : courses.find((item) => item.id === query.get("course"));
  const selected = course?.id;
  const mode = catalogue ? "courses" : course || query.get("view") === "discover" ? "discover" : "for-you";
  // Five things and then it's finished. The endless version is still there for anybody who wants to keep going.
  const more = mode === "for-you" && query.get("view") === "more";
  const topic = query.get("subject");
  const subject = mode === "discover" && !course && topic && subjects.includes(topic) ? topic : "All subjects";
  const picking = mode === "for-you" && query.get("interests") === "1";
  const interestButton = useRef<HTMLButtonElement>(null);
  const wasPicking = useRef(picking);
  useEffect(() => {
    if (wasPicking.current && !picking) interestButton.current?.focus();
    wasPicking.current = picking;
  }, [picking]);
  const filtered = useMemo(
    () =>
      subject === "All subjects"
        ? courses
        : courses
            .map((c) => ({
              ...c,
              lessons: c.lessons.filter((l) => l.subject === subject),
            }))
            .filter((c) => c.lessons.length),
    [courses, subject],
  );
  function choose(course?: StreamCourse) {
    show(course ? { course: course.id } : { view: "discover" });
  }
  const title = course?.title ?? { courses: "Short courses", discover: "Explore", "for-you": "For you" }[mode];
  useEffect(() => {
    document.title = `${title} · Brainbuilder`;
  }, [title]);
  return (
    <div className="discovery micro-learning">
      <header className="discovery-header">
        <h1 className="sr-only">{title}</h1>
        <nav aria-label="Learning paths">
          <button aria-current={mode === "for-you" && !picking ? "page" : undefined} onClick={() => show()}>
            For you
          </button>
          <button aria-current={mode === "discover" && !course ? "page" : undefined} onClick={() => choose()}>
            Explore
          </button>
          <button
            aria-current={catalogue || course ? "page" : undefined}
            onClick={() => show({ view: "courses" })}
          >
            Courses
          </button>
        </nav>
        <div className="discovery-tools">
          {mode === "for-you" && !picking && (
            <button
              ref={interestButton}
              onClick={() => show(more ? { view: "more", interests: "1" } : { interests: "1" })}
              aria-label="Your interests"
              title="Your interests"
            >
              <SlidersHorizontal size={19} aria-hidden="true" />
              <span>Interests</span>
            </button>
          )}
          <ActionLink
            href="/browse"
            variant="quiet"
            onNavigate={onNavigate}
            aria-label="Full course library"
            title="Full course library"
          >
            <BookOpen size={19} aria-hidden="true" />
            <span>Library</span>
          </ActionLink>
        </div>
      </header>
      {notice && (
        <p role="status" className="feed-save-notice">
          {notice}
        </p>
      )}
      {picking ? (
        <InterestPicker
          courses={courses}
          profile={profile}
          onSave={(edit) => {
            save(edit);
            dealTrayAgain(edit(profile), lessons);
            show(more ? { view: "more" } : {});
          }}
          onCancel={() => show(more ? { view: "more" } : {})}
        />
      ) : mode === "for-you" && !more ? (
        <TrayPage feed={feed} onNavigate={onNavigate} />
      ) : catalogue ? (
        <div className="stream-courses">
          {kitCourses.map((item) => (
            <article key={item.id}>
              <button onClick={() => onNavigate(`/courses/${item.id}`)} aria-label={`Open ${item.title}`}>
                <CoursePicture picture={item.picture} size={64} />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.lessons.length} lessons</small>
                </span>
                <ChevronRight aria-hidden="true" size={18} />
              </button>
            </article>
          ))}
          {courses.map((item) => (
            <article key={item.id}>
              <button onClick={() => choose(item)} aria-label={`Explore ${item.title}`}>
                <LearningArtwork art={item.lessons[0].art} variant="thumbnail" />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.lessons.length} {item.lessons.length === 1 ? "idea" : "ideas"}
                  </small>
                </span>
                <ChevronRight aria-hidden="true" size={18} />
              </button>
              <ActionLink
                href={item.path}
                variant="quiet"
                onNavigate={onNavigate}
                aria-label={`Open lessons for ${item.title}`}
              >
                Open lessons
              </ActionLink>
            </article>
          ))}
        </div>
      ) : (
        <>
          {mode === "discover" &&
            (course ? (
              <div className="stream-toolbar">
                <button onClick={() => show({ view: "courses" })}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  All courses
                </button>
                <span>{course.title}</span>
              </div>
            ) : (
              <label className="stream-toolbar">
                Topic
                <select
                  value={subject}
                  onChange={(event) => {
                    const name = event.currentTarget.value;
                    show(name === "All subjects" ? { view: "discover" } : { view: "discover", subject: name });
                  }}
                >
                  <option>All subjects</option>
                  {subjects.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            ))}
          <LearningStream
            key={JSON.stringify([mode, selected, subject])}
            courses={filtered}
            personalization={mode === "for-you" ? { profile, state, save } : undefined}
            selected={selected}
            onCourse={choose}
            onNavigate={onNavigate}
          />
          <ActionLink href="/learn/scroll" variant="quiet" onNavigate={onNavigate}>
            Open scrolling lessons <ArrowRight size={18} aria-hidden="true" />
          </ActionLink>
        </>
      )}
    </div>
  );
}

type StreamProps = {
  courses: StreamCourse[];
  selected?: string;
  personalization?: Personalization;
  onCourse: (course: StreamCourse) => void;
  onNavigate: (path: string) => void;
};

function readPosition(key: string, count: number) {
  try {
    const value = Number(sessionStorage.getItem(key));
    if (Number.isSafeInteger(value) && value >= 0 && value < count) return value;
  } catch {
    /* Tab storage is optional. */
  }
  return 0;
}

// One explicit cursor. Neither scrolling, resizing nor changing presentation can advance it.
export function LearningStream({ courses, selected, personalization, onCourse, onNavigate }: StreamProps) {
  // The visible list and ranking session share one catalogue until navigation.
  // An import in another tab must not move the reader or append a duplicate.
  const [{ ideas, bookmark }] = useState(() => ({
    ideas: streamIdeas(courses, selected),
    bookmark: "brainbuilder.ideas:" + JSON.stringify(selected ?? courses.map((c) => c.id)),
  }));
  const [session] = useState(() =>
    personalization ? forYouSession(courses, personalization.profile, "ideas") : undefined,
  );
  const [index, setIndex] = useState(() => session?.index ?? readPosition(bookmark, ideas.length));
  const recommendation =
    personalization && session
      ? session.feed.page(index, 1, personalization.profile, personalization.state)[0]
      : undefined;
  const item = session ? recommendation : ideas[index];
  const seen = useRef<string | undefined>(undefined);
  const reader = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!personalization || !recommendation || seen.current === recommendation.key) return;
    seen.current = recommendation.key;
    personalization.save((current) => feedSeen(current, recommendation));
  }, [personalization, recommendation]);

  if (!item) return <p className="stream-end">No ideas available. Try a different subject.</p>;
  function go(to: number) {
    if (to < 0 || to >= ideas.length || to === index) return;
    if (session) session.index = to;
    else {
      try {
        sessionStorage.setItem(bookmark, String(to));
      } catch {
        /* The current visit still works. */
      }
    }
    setIndex(to);
  }
  const end = index === ideas.length - 1;
  return (
    <section
      ref={reader}
      className="stream-layout"
      aria-label="Learning discovery stream"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          go(index + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div className="stream-remote" role="group" aria-label="Idea navigation">
        <button
          aria-label="Previous idea"
          title="Previous idea"
          disabled={index <= (session?.feed.startIndex ?? 0)}
          onClick={() => go(index - 1)}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <span>
          {index + 1} / {ideas.length}
        </span>
        <button disabled={end} onClick={() => go(index + 1)}>
          Next idea <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {item.lesson.title}
      </span>
      <StreamCard
        key={JSON.stringify([item.course.id, item.lesson.id])}
        entry={item}
        personalization={personalization}
        onCourse={selected ? undefined : () => onCourse(item.course)}
        onNavigate={onNavigate}
      />
      {end && (
        <div className="stream-end">
          <p>{selected ? "Last idea in this course" : "Last idea in this selection"}</p>
          {selected && (
            <ActionLink href={item.course.path} variant="quiet" onNavigate={onNavigate}>
              Open course lessons
            </ActionLink>
          )}
          {ideas.length > 1 && (
            <button
              onClick={() => {
                go(0);
                reader.current?.focus({ preventScroll: true });
                reader.current?.scrollIntoView?.({ block: "start" });
              }}
            >
              Start again
            </button>
          )}
        </div>
      )}
    </section>
  );
}

type Idea = Pick<StreamEntry, "lesson" | "course" | "format"> & { reason?: string };
const labels: Record<StreamFormat, string> = {
  read: "Read",
  slides: "Slides",
  story: "Story",
  challenge: "Challenge",
};

function IdeaOptions({
  entry,
  personalization,
  onCourse,
}: {
  entry: Idea;
  personalization?: Personalization;
  onCourse?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  const vote = personalization?.profile.feedback[entry.course.id];
  return (
    <div
      className="idea-options"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button ref={trigger} aria-label="Idea options" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Ellipsis aria-hidden="true" size={21} />
      </button>
      {open && (
        <div className="idea-menu">
          {entry.reason && <p>{entry.reason}</p>}
          {onCourse && (
            <button onClick={onCourse}>
              <Layers size={17} aria-hidden="true" />
              {entry.course.title}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
          {personalization && (
            <>
              {([1, -1] as const).map((value) => (
                <button
                  key={value}
                  aria-pressed={vote === value}
                  onClick={() =>
                    personalization.save((current) => {
                      const id = entry.course.id;
                      // Undo only the vote the reader saw, preserving a newer vote in another tab.
                      if ((vote === value) !== (current.feedback[id] === value)) return current;
                      return feedFeedback(current, id, value);
                    })
                  }
                >
                  {value === 1 ? "More from this course" : "Less from this course"}
                </button>
              ))}
              {vote && (
                <small role="status">
                  {vote === 1 ? "More" : "Fewer"} ideas from this course. Press again to undo.
                </small>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function StreamCard({
  entry,
  onCourse,
  onNavigate,
  personalization,
}: {
  entry: Idea;
  onCourse?: () => void;
  onNavigate: StreamProps["onNavigate"];
  personalization?: Personalization;
}) {
  const { lesson } = entry;
  const [format, setFormat] = useState(entry.format);
  const [playing, setPlaying] = useState(false);
  const formats = lessonFormats(lesson);
  const question = lesson.explainer?.question.trim();
  const challengeLab = labForLesson(lesson.id, lesson.games[0]?.kind);
  return (
    <article className="stream-card" aria-label={`${lesson.title}, ${streamFormats[format]}`}>
      <div className="idea-meta">
        <span>{lesson.subject}</span>
        {(onCourse || personalization) && (
          <IdeaOptions entry={entry} onCourse={onCourse} personalization={personalization} />
        )}
      </div>
      <div className="feed-card-intro">
        <h2>{lesson.title}</h2>
        <LearningArtwork art={lesson.art} variant="cover" className="feed-card-art" priority />
      </div>
      {formats.length > 1 && (
        <ChoiceGroup
          label="Lesson format"
          choices={formats.map((value) => ({ value, label: labels[value] }))}
          value={format}
          onChange={setFormat}
        />
      )}
      {question && question !== lesson.title.trim() && format !== "challenge" && (
        <h3 className="stream-question">{question}</h3>
      )}
      {format === "read" ? (
        <>
          <p className="stream-explanation">{lesson.explainer?.explanation ?? lesson.idea}</p>
          {lesson.explainer?.steps && <WorkedSteps steps={lesson.explainer.steps} />}
          {!lesson.explainer && (
            <details className="stream-answer">
              <summary>See an example</summary>
              <p>{lesson.example}</p>
              <p>{lesson.takeaway}</p>
            </details>
          )}
          {lesson.explainer && (
            <details className="stream-answer">
              <summary>Reveal answer</summary>
              <p>{lesson.explainer.answer}</p>
            </details>
          )}
        </>
      ) : format === "slides" ? (
        <SlideDeck lesson={lesson} />
      ) : format === "story" && lesson.story ? (
        <StoryPlayer story={lesson.story} answer={lesson.explainer?.answer} question={question} />
      ) : (
        <div className="stream-challenge">
          <p>{challengeLab ? labDetails[challengeLab].instruction : lesson.games[0]?.prompt}</p>
          <button className="micro-button primary" onClick={() => setPlaying(true)}>
            Play the challenge <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      {lesson.context && format !== "challenge" && format !== "slides" && (
        <details className="stream-answer">
          <summary>Read the rest of the explanation</summary>
          {lesson.context.map((page, i) => (
            <p key={i}>{page.body}</p>
          ))}
        </details>
      )}
      <ActionLink
        href={feedLessonPath(lesson.path)}
        variant={format === "read" ? "primary" : "quiet"}
        onNavigate={onNavigate}
      >
        Study this idea <ArrowRight size={18} aria-hidden="true" />
      </ActionLink>
      {playing && <ChallengeDialog lesson={lesson} onClose={() => setPlaying(false)} onNavigate={onNavigate} />}
    </article>
  );
}
function WorkedSteps({ steps }: { steps: LearningSlide[] }) {
  const [step, setStep] = useState(0);
  return (
    <section className="stream-worked" aria-label="Worked example">
      <div aria-live="polite" aria-atomic="true">
        <span className="stream-chunk-label">
          Worked example · {step + 1} / {steps.length}
        </span>
        <h3>{steps[step].title}</h3>
        <p>{steps[step].body}</p>
      </div>
      <div className="stream-worked-controls">
        <button className="micro-button quiet" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Previous step
        </button>
        <button
          className="micro-button quiet"
          disabled={step === steps.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
      </div>
    </section>
  );
}
export function SlideDeck({ lesson }: { lesson: StreamLesson }) {
  const { track, page, go, onScroll } = useCarousel(lesson.slides.length);
  return (
    <div className="stream-deck">
      <div className="stream-slide-track" ref={track} onScroll={onScroll} aria-label="Horizontal reading slides">
        {lesson.slides.map((slide, i) => (
          <section
            key={i}
            className="stream-slide"
            aria-hidden={i !== page}
            inert={i !== page}
            aria-label={`Slide ${i + 1} of ${lesson.slides.length}`}
          >
            <h3>{slide.title}</h3>
            <p>{slide.body}</p>
          </section>
        ))}
      </div>
      <div className="stream-slide-controls">
        <button aria-label="Previous reading slide" disabled={page === 0} onClick={() => go(page - 1)}>
          <ChevronLeft size={20} />
        </button>
        <span aria-live="polite">
          {page + 1} / {lesson.slides.length}
        </span>
        <button
          aria-label="Next reading slide"
          disabled={page === lesson.slides.length - 1}
          onClick={() => go(page + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
function ChallengeDialog({
  lesson,
  onClose,
  onNavigate,
}: {
  lesson: StreamLesson;
  onClose: () => void;
  onNavigate: (path: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const origin = useRef(document.activeElement as HTMLElement | null);
  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => {
      d?.close();
      origin.current?.focus();
    };
  }, []);
  return (
    <dialog
      className="stream-game-dialog micro-learning"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
          onClose();
      }}
      aria-label={`${lesson.title} practice`}
    >
      <header>
        <strong>{lesson.title}</strong>
        <button className="micro-button quiet" aria-label="Close practice" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      {step < lesson.games.length ? (
        <MicroGamePlayer
          key={step}
          game={lesson.games[step]}
          lessonId={lesson.lessonId}
          number={step + 1}
          total={lesson.games.length}
          onNext={(correct) => {
            setResults((r) => [...r, correct]);
            setStep((s) => s + 1);
          }}
        />
      ) : (
        <div className="stream-game-complete">
          <h2>Practice complete</h2>
          <p>
            {results.filter(Boolean).length} of {results.length} challenges completed without help. This
            exploration round does not change your saved mastery.
          </p>
          <button className="micro-button primary" onClick={onClose}>
            Back to the idea
          </button>
          <button className="micro-button quiet" onClick={() => onNavigate(feedLessonPath(lesson.path))}>
            Open the full lesson
          </button>
        </div>
      )}
    </dialog>
  );
}
