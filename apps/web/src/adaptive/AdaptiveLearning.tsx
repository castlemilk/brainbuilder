import { browseLessonReturn } from "../browse/location";
import { LearnWorkspace, workspaceTabs } from "./LearnWorkspace";
import { SessionCompletion, SessionReflection } from "./SessionReview";
import { feedLessonReturn } from "../discovery/lesson-origin";
import { StoryPlayer } from "../discovery/StoryPlayer";
import { InteractiveLab } from "./games/InteractiveLab";
import { ProbabilityLab } from "./games/ProbabilityLab";
import { ConnectionBoard, SequenceBoard } from "./games/ManipulationBoards";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Clock3,
  Lightbulb,
  X,
  Volume2,
  Pause,
} from "../design/icons/glyphs";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  reviewSessionReturn,
  resolvePlanIdeas,
  type SessionResult,
  labForLesson,
  gameLabel,
  isGameCorrect,
  studyPlan,
  recordMicroLesson,
  shuffled,
  type Confidence,
  type MicroGame,
  type MicroLesson,
} from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons, getProgress, useLearningStore } from "./store";
import { LearningNotice, sessionDurations } from "./LearningPrimitives";
import { shortSessionPath } from "./short-session";
import "./adaptive.css";
import "./lesson.css";

import type { Navigate } from "../lib/navigation";

import { MaterialStudio } from "./MaterialStudio";
export { MaterialStudio } from "./MaterialStudio";

export function AdaptiveLearning({ onNavigate, navigation }: { onNavigate: Navigate; navigation?: object }) {
  const { state, lessons, save, savedLessonIds } = useLearningStore();
  function readSelections() {
    const params = new URLSearchParams(window.location.search);
    const requestedMinutes = Number(params.get("minutes") ?? 5);
    const requestedSubject = params.get("subject") ?? "All subjects";
    return {
      minutes: sessionDurations.find((value) => value === requestedMinutes) ?? 5,
      subject: lessons.some((lesson) => lesson.subject === requestedSubject) ? requestedSubject : "All subjects",
      view: workspaceTabs.find((tab) => tab.id === params.get("view"))?.id ?? "learn",
      start: params.get("start") === "1",
      planIds: params.getAll("idea"),
      lessonId: params.get("lesson"),
      gameKind: params.get("game"),
      courseId: params.get("course"),
    };
  }
  const reviewReturn = reviewSessionReturn(window.location.search);
  const browseReturn = new URLSearchParams(window.location.search).get("from") === "browse";
  const feedReturn = feedLessonReturn(window.location.search);
  const [initial] = useState(readSelections);
  const [minutes, setMinutes] = useState(initial.minutes);
  const [subject, setSubject] = useState(initial.subject);
  const [view, setView] = useState(initial.view);
  function selectedQueue(selection: ReturnType<typeof readSelections>): MicroLesson[] {
    if (!selection.start) return [];
    if (selection.planIds.length) return resolvePlanIdeas(selection.planIds, lessons);
    if (selection.courseId) {
      const course = lessons.filter((l) => l.course?.id === selection.courseId);
      return course.sort((a, b) => a.course!.position - b.course!.position);
    }
    const single = lessons.find((l) => l.id === selection.lessonId);
    if (single) {
      const game = single.games.find((g) => g.kind === selection.gameKind);
      if (selection.gameKind && !game) return [];
      return game ? [{ ...single, games: [game] }] : [single];
    }
    if (selection.lessonId || selection.gameKind) return [];
    const { subject, minutes } = selection;
    return studyPlan(state, lessons, { view: "plan", subject, minutes }).queue.map((entry) => entry.lesson);
  }
  const [queue, setQueue] = useState(() => selectedQueue(initial));
  const [missingSession, setMissingSession] = useState(initial.start && queue.length === 0);
  const [sessionId, setSessionId] = useState(0);
  const [index, setIndex] = useState(0);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [done, setDone] = useState<SessionResult[]>([]);
  const [saved, setSaved] = useState(true);
  const [bookmarkNotice, setBookmarkNotice] = useState("");
  const [finished, setFinished] = useState(false);
  const [exitTarget, setExitTarget] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const exitDialog = useRef<HTMLDialogElement>(null);
  const bypassExit = useRef(false);
  const returning = useRef(false);
  const previousNavigation = useRef(navigation);

  function updateUrl(
    next: {
      view?: string;
      minutes?: number;
      subject?: string;
      start?: boolean;
      lesson?: string;
      game?: string;
    },
    push = false,
  ) {
    const params = new URLSearchParams(window.location.search);
    if (next.start !== undefined) {
      params.delete("idea");
      params.delete("lesson");
      params.delete("game");
      params.delete("course");
    }
    Object.entries(next).forEach(([key, value]) => {
      if (value === false || value === undefined) params.delete(key);
      else params.set(key, value === true ? "1" : String(value));
    });
    window.history[push ? "pushState" : "replaceState"](
      push ? {} : window.history.state,
      "",
      params.size ? `/learn?${params}` : "/learn",
    );
  }
  function chooseView(next: typeof view) {
    if (next === view && !finished) return;
    setView(next);
    setMissingSession(false);
    updateUrl({ view: next, start: false }, true);
  }
  useEffect(() => {
    const sync = () => {
      const next = readSelections();
      setMinutes(next.minutes);
      setSubject(next.subject);
      setView(next.view);
      const nextQueue = selectedQueue(next);
      // Back can open another game under the same lesson ID. Discard the previous game draft.
      setSessionId((id) => id + 1);
      setQueue(nextQueue);
      setMissingSession(next.start && nextQueue.length === 0);
      setIndex(0);
      setLessonProgress(0);
      setDone([]);
      setFinished(false);
      setExitTarget(null);
      setBookmarkNotice("");
      bypassExit.current = false;
    };
    const staged = () => {
      setQueue([]);
      setMissingSession(false);
      setView("material");
      setFinished(false);
    };
    // The shell owns pushState and popstate. Standalone embeds still handle Back and Forward.
    if (previousNavigation.current !== navigation) {
      previousNavigation.current = navigation;
      sync();
    }
    if (!navigation) window.addEventListener("popstate", sync);
    window.addEventListener("brainbuilder:material-staged", staged);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("brainbuilder:material-staged", staged);
    };
  }, [lessons, state, navigation]);
  useEffect(() => {
    if (queue.length || finished || returning.current) heading.current?.focus();
    returning.current = false;
  }, [index, finished, queue]);
  useEffect(() => {
    document.title = `${queue[index]?.title ?? (finished ? "Session complete" : workspaceTabs.find((tab) => tab.id === view)?.title)} — Brainbuilder`;
  }, [queue, index, finished, view]);
  useEffect(() => {
    if (!queue.length) return;
    const beforeNavigate = (event: Event) => {
      if (bypassExit.current) return;
      event.preventDefault();
      setExitTarget((event as CustomEvent<string>).detail);
    };
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("brainbuilder:before-navigate", beforeNavigate);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      window.removeEventListener("brainbuilder:before-navigate", beforeNavigate);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [queue.length]);
  useEffect(() => {
    const dialog = exitDialog.current;
    if (!exitTarget || !dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal?.();
    return () => {
      dialog.close?.();
      if (!bypassExit.current) previous?.focus();
    };
  }, [exitTarget]);

  function start(selection: MicroLesson | MicroLesson[]) {
    const single = Array.isArray(selection) ? undefined : selection;
    const path = shortSessionPath(single ? [single] : (selection as MicroLesson[]));
    if (path) return onNavigate(path);
    setMissingSession(false);
    setQueue(Array.isArray(selection) ? selection : [selection]);
    setIndex(0);
    setLessonProgress(0);
    setDone([]);
    setFinished(false);
    bypassExit.current = false;
    setBookmarkNotice("");
    updateUrl({
      start: true,
      lesson: single?.id,
      game: single?.games.length === 1 ? single.games[0].kind : undefined,
    });
  }
  function leave() {
    const target = exitTarget;
    returning.current = target === "workspace";
    bypassExit.current = true;
    setExitTarget(null);
    setQueue([]);
    setFinished(false);
    updateUrl({ start: false });
    if (target && target !== "workspace") onNavigate(target);
  }
  function complete(score: number, confidence: Confidence) {
    const lesson = queue[index];
    if (!lesson) return;
    setBookmarkNotice("");
    const next = recordMicroLesson(getProgress(), lesson.id, score, confidence);
    if (index === queue.length - 1) next.completedSessions += 1;
    setSaved(save(next));
    setDone((current) => [
      ...current,
      {
        lessonId: lesson.id,
        title: lesson.title,
        score,
        checks: lesson.games.length,
        confidence,
        dueAt: next.concepts[lesson.id].dueAt,
      },
    ]);
    setLessonProgress(0);
    if (index + 1 < queue.length) setIndex((i) => i + 1);
    else {
      setQueue([]);
      setFinished(true);
      updateUrl({ start: false });
    }
  }
  const lesson = queue[index];
  const bookmarked = lesson && savedLessonIds.includes(lesson.id);
  const returnHref = reviewReturn ?? (browseReturn ? browseLessonReturn(window.location.search) : feedReturn);
  return (
    <section className={`micro-workspace${lesson ? " is-studying" : ""}`}>
      {returnHref && (
        <button className="micro-button quiet micro-back" onClick={() => onNavigate(returnHref)}>
          <ArrowLeft size={18} aria-hidden="true" />
          {reviewReturn
            ? "Back to review queue"
            : browseReturn
              ? "Back to Explore"
              : feedReturn === "/feed"
                ? "Back to For you"
                : "Back to feed"}
        </button>
      )}
      {missingSession && (
        <LearningNotice tone="error">
          That session is unavailable on this device. Choose another idea or import the lesson in My material.
        </LearningNotice>
      )}
      {lesson ? (
        <>
          <div className="micro-session-top">
            <span>
              <Clock3 size={16} aria-hidden="true" />
              {minutes} min session
              <span className="micro-session-count">
                Idea {index + 1} of {queue.length}
              </span>
            </span>
            <button className="micro-button quiet" onClick={() => setExitTarget("workspace")}>
              Leave session <X size={16} aria-hidden="true" />
            </button>
          </div>
          <progress
            className="micro-progress"
            aria-label="Session progress"
            max={queue.length}
            value={index + lessonProgress}
          />
          <div className="micro-study-layout">
            <div className="micro-study-main">
              <header className="micro-lesson-heading">
                <h1 className="micro-title" tabIndex={-1} ref={heading}>
                  {lesson.title}
                </h1>
                <button
                  type="button"
                  className="micro-button quiet lesson-save"
                  aria-pressed={bookmarked}
                  onClick={() => {
                    const ids = getSavedLessons();
                    const removing = ids.includes(lesson.id);
                    const persisted = setSavedLessons(
                      removing ? ids.filter((id) => id !== lesson.id) : [...ids, lesson.id],
                    );
                    setBookmarkNotice(
                      persisted
                        ? removing
                          ? "Removed from Saved learning."
                          : "Added to Saved learning on this device."
                        : "Saved learning is available for this visit. This browser could not save the change.",
                    );
                  }}
                >
                  <Bookmark size={17} aria-hidden="true" fill={bookmarked ? "currentColor" : "none"} />
                  {bookmarked ? "Remove from Saved" : "Save for later"}
                </button>
              </header>
              {bookmarkNotice && <p role="status">{bookmarkNotice}</p>}
              <MicroSession
                key={`${sessionId}-${lesson.id}`}
                lesson={lesson}
                onComplete={complete}
                onProgress={setLessonProgress}
              />
            </div>
            <aside className="micro-session-guide" aria-label="Your session">
              <h2>In this session</h2>
              <ol>
                {queue.map((item, position) => (
                  <li
                    key={item.id}
                    aria-current={position === index ? "step" : undefined}
                    data-complete={position < index}
                  >
                    <span className="micro-guide-marker">
                      {position < index ? <Check size={15} aria-hidden="true" /> : position + 1}
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <span>
                        {position < index ? "Completed" : position === index ? "Learning now" : "Up next"}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="micro-guide-note">
                <BookOpen size={20} aria-hidden="true" />
                <p>Take your time. There’s no countdown.</p>
              </div>
              <p className="micro-save-note">
                {index ? `${index} ${index === 1 ? "idea" : "ideas"} completed. ` : ""}
                Completed ideas are kept. This idea restarts if you leave.
              </p>
            </aside>
          </div>
          {!saved && (
            <LearningNotice tone="error">
              Browser storage is unavailable. Your completed ideas will last for this visit only.
            </LearningNotice>
          )}
        </>
      ) : finished ? (
        <SessionCompletion
          onNavigate={onNavigate}
          results={done}
          saved={saved}
          headingRef={heading}
          onNext={() => {
            returning.current = true;
            setFinished(false);
            chooseView("learn");
          }}
        />
      ) : (
        <LearnWorkspace
          heading={heading}
          view={view}
          onNavigate={onNavigate}
          state={state}
          lessons={lessons}
          subject={subject}
          minutes={minutes}
          onSubject={(value) => {
            setSubject(value);
            updateUrl({ subject: value });
          }}
          onMinutes={(value) => {
            setMinutes(value);
            updateUrl({ minutes: value });
          }}
          onStart={start}
        >
          <MaterialStudio onStart={start} />
        </LearnWorkspace>
      )}
      {exitTarget && (
        <dialog
          ref={exitDialog}
          className="micro-exit-dialog"
          aria-labelledby="micro-exit-title"
          aria-describedby="micro-exit-description"
          onCancel={(event) => {
            event.preventDefault();
            setExitTarget(null);
          }}
        >
          <Pause size={28} aria-hidden="true" />
          <h2 id="micro-exit-title">Leave this session?</h2>
          <p id="micro-exit-description">
            Completed ideas are kept. Your current idea will restart when you return.
          </p>
          <div>
            <button autoFocus className="micro-button primary" onClick={() => setExitTarget(null)}>
              Keep learning
            </button>
            <button className="micro-button" onClick={leave}>
              Leave session
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}

export function MicroSession({
  lesson,
  onComplete,
  onProgress,
}: {
  lesson: MicroLesson;
  onComplete: (score: number, confidence: Confidence) => void;
  onProgress?: (value: number) => void;
}) {
  const [stage, setStage] = useState(-1);
  const [scores, setScores] = useState<boolean[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [audioError, setAudioError] = useState("");
  const canSpeak =
    typeof window !== "undefined" &&
    typeof window.speechSynthesis?.speak === "function" &&
    typeof SpeechSynthesisUtterance !== "undefined";
  const stageHeading = useRef<HTMLHeadingElement>(null);
  const committed = useRef(false);
  useEffect(
    () => () => {
      if (canSpeak) window.speechSynthesis.cancel();
    },
    [canSpeak],
  );
  useEffect(() => {
    stageHeading.current?.focus();
    onProgress?.((stage + 1) / (lesson.games.length + 2));
  }, [stage, lesson.games.length, onProgress]);
  function speak() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${lesson.idea} For example. ${lesson.example}`);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      setSpeaking(false);
      if (event.error === "canceled" || event.error === "interrupted") return;
      setAudioError("Audio is unavailable. You can continue with the text below.");
    };
    setAudioError("");
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }
  function finish(confidence: Confidence) {
    if (committed.current) return;
    committed.current = true;
    onComplete(scores.filter(Boolean).length / lesson.games.length, confidence);
  }
  return (
    <div className="micro-session">
      <ol className="micro-step-strip" aria-label="Learning steps">
        {["Understand", "Play", "Remember"].map((label, position) => {
          const current = stage === -1 ? 0 : stage < lesson.games.length ? 1 : 2;
          return (
            <li
              key={label}
              aria-current={current === position ? "step" : undefined}
              data-complete={position < current}
            >
              <span>{position < current ? <Check size={14} aria-hidden="true" /> : position + 1}</span>
              {label}
            </li>
          );
        })}
      </ol>
      {stage === -1 ? (
        <div className="micro-reading">
          <div className="micro-reading-top">
            <h2 ref={stageHeading} tabIndex={-1}>
              The idea
            </h2>
            {canSpeak && (
              <button className="micro-button quiet" onClick={speak}>
                <Volume2 size={17} />
                {speaking ? "Stop audio" : "Listen"}
              </button>
            )}
          </div>
          <p>{lesson.idea}</p>
          {audioError && <p role="status">{audioError}</p>}
          <div className="micro-worked-example">
            <h3>Make it concrete</h3>
            <p>{lesson.example}</p>
          </div>
          {lesson.presentation?.story && <StoryPlayer story={lesson.presentation.story} answer={lesson.presentation.explainer?.answer} question={lesson.presentation.explainer?.question.trim()} />}
          <button
            className="micro-button primary"
            onClick={() => {
              if (canSpeak) window.speechSynthesis.cancel();
              setSpeaking(false);
              setStage(0);
            }}
          >
            Try it in a game <ArrowRight size={18} />
          </button>
        </div>
      ) : stage < lesson.games.length ? (
        <MicroGamePlayer
          key={`${lesson.id}-${stage}`}
          game={lesson.games[stage]}
          lessonId={lesson.id}
          number={stage + 1}
          total={lesson.games.length}
          onNext={(correct) => {
            setScores((s) => [...s, correct]);
            setStage((s) => s + 1);
          }}
        />
      ) : (
        <SessionReflection takeaway={lesson.takeaway} headingRef={stageHeading} onChoose={finish} />
      )}
    </div>
  );
}

export function MicroGamePlayer(props: {
  game: MicroGame;
  lessonId?: string;
  number: number;
  total: number;
  onNext: (correct: boolean) => void;
}) {
  const lab = labForLesson(props.lessonId, props.game.kind);
  if (lab === "probability")
    return <ProbabilityLab key={lab} number={props.number} total={props.total} onNext={props.onNext} />;
  return lab ? (
    <InteractiveLab key={lab} id={lab} number={props.number} total={props.total} onNext={props.onNext} />
  ) : (
    <StandardMicroGamePlayer {...props} />
  );
}

function StandardMicroGamePlayer({
  game,
  number,
  total,
  onNext,
}: {
  game: MicroGame;
  number: number;
  total: number;
  onNext: (correct: boolean) => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const items = useMemo(() => (game.kind === "order" ? shuffled(game.items) : []), [game]);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const checkButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (choice !== null) checkButton.current?.focus();
  }, [choice]);
  const continued = useRef(false);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const complete =
    game.kind === "choice"
      ? choice !== null
      : game.kind === "order"
        ? order.length === game.items.length
        : Object.keys(pairs).length === game.pairs.length;
  useEffect(() => {
    if (result !== null) feedbackHeading.current?.focus();
  }, [result]);
  function check() {
    if (result !== null) return;
    const answer = game.kind === "choice" ? choice! : game.kind === "order" ? order : pairs;
    setResult(isGameCorrect(game, answer));
  }
  return (
    <div className="micro-game">
      <div className="micro-game-meta">
        <span>{gameLabel(game)}</span>
        <span>
          Game {number} / {total}
        </span>
      </div>
      <h2 tabIndex={-1} ref={heading}>
        {game.prompt}
      </h2>
      {game.kind === "choice" && (
        <div className="micro-choices">
          {game.options.map((option, i) => (
            <button
              key={option}
              disabled={result !== null}
              aria-pressed={choice === i}
              data-result={
                result === null
                  ? undefined
                  : i === game.answer
                    ? "correct"
                    : choice === i
                      ? "incorrect"
                      : undefined
              }
              onClick={() => setChoice(i)}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {option}
              {result !== null && i === game.answer && (
                <small className="micro-answer-mark">
                  <Check aria-hidden="true" size={17} />
                  Correct answer
                </small>
              )}
              {result === false && i === choice && <small className="micro-answer-mark">Your answer</small>}
            </button>
          ))}
        </div>
      )}
      {game.kind === "order" && (
        <SequenceBoard items={items} order={order} onChange={setOrder} disabled={result !== null} />
      )}
      {game.kind === "match" && (
        <ConnectionBoard game={game} pairs={pairs} onChange={setPairs} disabled={result !== null} />
      )}
      {result === null ? (
        <div className="micro-game-actions">
          <div className="micro-guided-action">
            <button
              className="micro-button quiet"
              onClick={() => setHint(true)}
              disabled={hint}
              aria-describedby="guided-practice-note"
            >
              <Lightbulb size={17} />
              Show explanation
            </button>
            <small id="guided-practice-note">Using an explanation counts as guided practice.</small>
          </div>
          <button
            ref={checkButton}
            data-check-answer
            className="micro-button primary"
            disabled={!complete}
            onClick={check}
          >
            Check my answer <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div role="status" className={`micro-feedback ${result ? "correct" : "retry"}`}>
          <h3 tabIndex={-1} ref={feedbackHeading}>
            {result ? "You made the connection." : "A useful mistake. Here’s why."}
          </h3>
          <p>{game.explanation}</p>
          {!result && game.kind === "order" && (
            <ol>
              {game.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          )}
          {!result && game.kind === "match" && (
            <ul>
              {game.pairs.map((p) => (
                <li key={p.term}>
                  <strong>{p.term}:</strong> {p.meaning}
                </li>
              ))}
            </ul>
          )}
          <button
            className="micro-button primary"
            onClick={() => {
              if (continued.current) return;
              continued.current = true;
              onNext(result && !hint);
            }}
          >
            Continue <ArrowRight size={18} />
          </button>
        </div>
      )}
      {hint && result === null && (
        <LearningNotice>{game.explanation} This will count as guided practice.</LearningNotice>
      )}
    </div>
  );
}
