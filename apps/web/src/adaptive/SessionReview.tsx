import {
  reflectionChoices,
  gamesFor,
  sessionReviewCopy,
  completionDescription,
  sessionResultLabel,
  reviewDate,
  type SessionResult,
  type Confidence,
} from "@brainbuilder/learning-model";
import type { RefObject } from "react";
import { ArrowRight } from "../design/icons/glyphs";
import { LearningArtwork } from "../components/LearningArtwork";
import { TopicGame } from "../games/TopicGame";
import type { Navigate } from "../lib/navigation";
import { StateNotice } from "../states/ScreenState";
import "./session-review.css";

export function SessionReflection({
  takeaway,
  headingRef,
  onChoose,
}: {
  takeaway: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChoose: (confidence: Confidence) => void;
}) {
  return (
    <div className="session-reflection">
      <h2 ref={headingRef} tabIndex={-1}>
        {sessionReviewCopy.reflection}
      </h2>
      <blockquote>{takeaway}</blockquote>
      <p>{sessionReviewCopy.prompt}</p>
      <div className="reflection-choices">
        {reflectionChoices.map((choice) => (
          <button key={choice.id} onClick={() => onChoose(choice.id)}>
            <span>
              <strong>{choice.title}</strong>
              <span>{choice.detail}</span>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
export function SessionCompletion({
  results,
  saved,
  headingRef,
  onNext,
  onNavigate,
}: {
  results: SessionResult[];
  saved: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onNext: () => void;
  onNavigate: Navigate;
}) {
  const played = results.find((result) => gamesFor(`short:${result.lessonId}`).length > 0);
  return (
    <section className="session-completion">
      <LearningArtwork art="growing-understanding" variant="empty" priority />
      <h1 ref={headingRef} tabIndex={-1}>
        {sessionReviewCopy.complete}
      </h1>
      <p>{completionDescription(results.length)}</p>
      <ul>
        {results.map((result) => (
          <li key={result.lessonId}>
            <h2>{result.title}</h2>
            <p>{sessionResultLabel(result)}</p>
            <p>{reflectionChoices.find((choice) => choice.id === result.confidence)?.title}</p>
            <p>Review {reviewDate(result.dueAt)}</p>
          </li>
        ))}
      </ul>
      <p>{sessionReviewCopy.caveat}</p>
      {saved ? (
        <p className="session-save" role="status">
          Progress saved on this device.
        </p>
      ) : (
        <StateNotice error>
          Progress is available for this visit. This browser could not save the change.
        </StateNotice>
      )}
      {played && <TopicGame topic={`short:${played.lessonId}`} onNavigate={onNavigate} />}
      <button className="micro-button primary" onClick={onNext}>
        More short lessons <ArrowRight size={18} aria-hidden="true" />
      </button>
    </section>
  );
}
