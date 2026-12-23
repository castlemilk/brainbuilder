import { bitePath, biteSummary } from "../lib/topic-resources";
import type { LearningHome, LearningMode, QuizResult } from "@brainbuilder/learning-model";
import { ArrowLeft, ArrowRight, Bookmark, Check, Heart } from "../design/icons/glyphs";
import { customPathForBite, moduleBiteId } from "../lib/custom-learning";
import { LessonPlayer } from "../adaptive/LessonPlayer";
import { useLearningStore } from "../adaptive/store";
import { ActionLink, Button } from "../design/components";
import type { Navigate } from "../lib/navigation";
import { RouteLink } from "./RouteLink";
import "./learning-detail.css";

type QuizProps = {
  quiz: LearningHome["quizzes"][number];
  quizResult: QuizResult | null;
  answer?: string;
  quizStatus: "idle" | "checking";
  onAnswer: (id: string) => void;
};
type FeedProps = Omit<QuizProps, "quiz"> & {
  home: LearningHome;
  biteId: string;
  mode?: LearningMode;
  quiz?: QuizProps["quiz"];
  likedBites: Record<string, boolean>;
  onNavigate: Navigate;
  onToggleLike: (biteId: string) => void;
  onToggleSave: (bite: LearningHome["feed"][number]) => void;
};

export function FeedPage({
  home,
  biteId,
  mode = "visual",
  quiz,
  likedBites,
  onNavigate,
  onToggleLike,
  onToggleSave,
  ...check
}: FeedProps) {
  const { savedLessonIds } = useLearningStore();
  const bite = home.feed.find((item) => item.id === biteId);
  if (!bite || !quiz)
    return (
      <section className="lesson-detail">
        <h1>Feed unavailable</h1>
        <p>This lesson is unavailable. Choose another from the learning feed.</p>
        <ActionLink href="/feed" onNavigate={onNavigate}>
          Learning feed
        </ActionLink>
      </section>
    );

  const path = customPathForBite(home, biteId);
  const queue = path
    ? path.modules.map((item) => ({ ...item, id: moduleBiteId(path.id, item.id) }))
    : home.feed.filter((item) => !item.id.startsWith("custom-")).map((item) => ({ ...item, status: "" }));
  const index = queue.findIndex((item) => item.id === biteId);
  const next = path ? queue[index + 1] : queue[(index + 1) % queue.length];
  const notes = "notes" in bite && Array.isArray(bite.notes) ? bite.notes : undefined;
  const liked = Boolean(likedBites[bite.id]);
  const saved = savedLessonIds.includes(bite.id);
  const quickCheck = <QuickCheck key={quiz.id} quiz={quiz} {...check} />;
  return (
    <section className="lesson-detail">
      {path ? (
        <RouteLink className="lesson-back" to={`/topics/${path.id}`} onNavigate={onNavigate}>
          <ArrowLeft size={18} aria-hidden="true" /> Back to {path.title}
        </RouteLink>
      ) : (
        <h1>Learning feed</h1>
      )}
      <div className="lesson-grid">
        <article className="lesson-content">
          <header>
            <div className="lesson-heading">
              <span className="lesson-label">
                {path ? `Lesson ${index + 1} of ${queue.length} · ${queue[index].title}` : bite.topic}
              </span>
              <div className="lesson-actions">
                <Button
                  variant="secondary"
                  onClick={() => onToggleLike(bite.id)}
                  aria-pressed={liked}
                  aria-label="Like bite"
                >
                  <Heart size={19} aria-hidden="true" fill={liked ? "currentColor" : "none"} />
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => onToggleSave(bite)}
                  aria-pressed={saved}
                  aria-label="Save bite"
                >
                  <Bookmark size={19} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
                </Button>
              </div>
            </div>
            {path ? <h1>{bite.title}</h1> : <h2>{bite.title}</h2>}
            <p>{biteSummary(bite)}</p>
            <span role="status" className="lesson-label">
              {saved ? "Saved for later" : ""}
            </span>
          </header>
          {mode === "interactive" && quickCheck}
          <LessonPlayer bite={bite} mode={mode} notes={notes} />
          {mode !== "interactive" && quickCheck}
          {next && next !== bite && (
            <ActionLink href={bitePath(next.id, mode)} onNavigate={onNavigate}>
              {path ? `Next · ${next.title}` : "Next bite"} <ArrowRight size={18} aria-hidden="true" />
            </ActionLink>
          )}
          {path && !next && (
            <ActionLink href={`/topics/${path.id}`} onNavigate={onNavigate}>
              {path.progress === 1 ? "View completed path" : "Review path"}{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </ActionLink>
          )}
        </article>
        <nav aria-label="Learning feed" className="lesson-queue">
          <h2>{path ? "Your path" : "Up next"}</h2>
          {path && (
            <span className="lesson-label" role="status">
              {queue.filter((item) => item.status === "complete").length} of {queue.length} complete
            </span>
          )}
          {queue.map((item) => (
            <RouteLink
              key={item.id}
              to={bitePath(item.id, mode)}
              onNavigate={onNavigate}
              aria-current={item.id === bite.id ? "page" : undefined}
            >
              {item.title}
              {item.status === "complete" && <Check aria-label="Completed" size={18} />}
            </RouteLink>
          ))}
        </nav>
      </div>
    </section>
  );
}

function QuickCheck({ quiz, quizResult, quizStatus, answer, onAnswer }: QuizProps) {
  return (
    <section className="lesson-box lesson-quiz" aria-labelledby="bite-question">
      <span className="lesson-label">Quick check</span>
      <h3 id="bite-question">{quiz.question}</h3>
      {quiz.options.map((option) => (
        <Button
          key={option.id}
          variant="secondary"
          disabled={quizStatus === "checking"}
          aria-pressed={answer === option.id}
          onClick={() => onAnswer(option.id)}
        >
          {option.label}
        </Button>
      ))}
      <p role="status" data-correct={quizResult?.correct}>
        {quizStatus === "checking"
          ? "Checking answer…"
          : quizResult?.correct
            ? quizResult.xpAwarded > 0
              ? `Nice. +${quizResult.xpAwarded} XP`
              : "Correct. Already completed."
            : quizResult?.feedback}
      </p>
      {quizResult?.correct && <p>{quizResult.feedback}</p>}
    </section>
  );
}
