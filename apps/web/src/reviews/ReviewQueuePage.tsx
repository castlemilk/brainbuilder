import { useState } from "react";
import { Button, ChoiceGroup } from "../design/components";
import {
  IdeaLink,
  RecordAction,
  RecordAmounts,
  RecordLink,
  RecordPage,
  RecordDetails,
  RecordUnavailable,
  RecordTabs,
  SubjectSelector,
  useRecordTime,
} from "../records/RecordPage";
import { ArrowRight } from "../design/icons/glyphs";
import {
  reflectionChoices,
  reviewQueue,
  reviewQueueCopy as copy,
  reviewQueuePath,
  reviewSessionPath,
  type ReviewQueueLocation,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { useHistory } from "../records/history";
import { GoOver } from "../records/HistoryViews";
import { ScreenState } from "../states/ScreenState";
import "./reviews.css";

export function ReviewQueuePage({
  location,
  onNavigate,
}: {
  location: ReviewQueueLocation;
  onNavigate: (path: string) => void;
}) {
  const { state, lessons, unavailable } = useLearningStore();
  const now = useRecordTime();
  const over = useHistory(now).due, waiting = over.keeps.length + over.machines.length > 0;
  const [asked] = useState(waiting);
  const snapshot = reviewQueue(state, lessons, location, now),
    detail = snapshot.detail,
    filter = location.filter ?? "due",
    limit = location.limit ?? 6;
  const change = (next: Partial<ReviewQueueLocation>) => onNavigate(reviewQueuePath({ ...location, ...next }));
  const date = (value: number) =>
    new Date(value).toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  const queueLocation = { ...location, view: "queue" as const, idea: undefined },
    queuePath = reviewQueuePath(queueLocation);
  const emptySubject = snapshot.subject !== "All subjects" && !snapshot.due.length && !snapshot.upcoming.length;
  const spacing = location.view === "spacing";
  const due = filter === "due";
  const offset = due ? snapshot.batch.length : 0;
  const others = snapshot.rows.slice(offset, limit);
  function row(item: (typeof snapshot.rows)[number]) {
    const dateLabel = new Date(item.dueAt!).toLocaleDateString(undefined, { dateStyle: "medium" });
    return (
      <IdeaLink
        key={item.lesson.id}
        title={item.lesson.title}
        detail={`${item.lesson.subject} · Due ${dateLabel}`}
        label="Review details"
        href={reviewQueuePath({ ...location, idea: item.lesson.id })}
        onNavigate={onNavigate}
      />
    );
  }
  return (
    <RecordPage
      className="review-queue-page"
      onNavigate={onNavigate}
      viewKey={location.idea ?? location.view}
      back={location.idea ? { href: queuePath, label: "Back to review queue" } : undefined}
      title={
        location.idea
          ? (detail?.lesson.title ?? "Review unavailable")
          : spacing
            ? "How spacing works"
            : "Review queue"
      }
    >
      {!location.idea && (
        <RecordTabs
          label="Review learning"
          onNavigate={onNavigate}
          items={[
            { href: queuePath, active: !spacing, label: "Review queue" },
            {
              href: reviewQueuePath({ ...location, view: "spacing" }),
              active: spacing,
              label: "How spacing works",
            },
          ]}
        />
      )}
      {location.view === "spacing" && !location.idea ? (
        <>
          {copy.spacing.map((section, index) => (
            <section className="bb-section" key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              {index === 1 && (
                <dl className="review-choices">
                  {reflectionChoices.map((choice) => (
                    <div key={choice.id}>
                      <dt>{choice.title}</dt>
                      <dd>{choice.detail}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          ))}
          <RecordAction label="Open review queue" href={queuePath} onNavigate={onNavigate} />
        </>
      ) : unavailable.progress ? (
        <RecordUnavailable title="Reviews unavailable" onNavigate={onNavigate} />
      ) : location.idea ? (
        detail ? (
          <>
            <p className="review-status">{detail.dueAt! <= now ? "Ready for review" : "Upcoming review"}</p>
            <section className="bb-section">
              <h2>Your review record</h2>
              <p>
                {detail.attempts} {detail.attempts === 1 ? "practice" : "practices"} recorded
              </p>
              {detail.lastAt !== undefined && <p>Last practiced: {date(detail.lastAt)}</p>}
              <p>Suggested review: {date(detail.dueAt!)}</p>
            </section>
            {detail.dueAt! > now && (
              <p>Successful early practice keeps your review date. A difficult attempt can move it sooner.</p>
            )}
            <RecordAction
              label={detail.dueAt! <= now ? "Review this idea" : "Practice early"}
              href={reviewSessionPath([detail.lesson.id], location)}
              onNavigate={onNavigate}
            />
            <RecordLink
              className="bb-text-action"
              href={reviewQueuePath({ ...queueLocation, view: "spacing" })}
              onNavigate={onNavigate}
            >
              How spacing works
              <ArrowRight size={18} aria-hidden="true" />
            </RecordLink>
          </>
        ) : (
          <ScreenState
            kind="empty"
            title="This review is unavailable"
            description="It may be outside this subject or no longer in this library. Existing learning records are preserved."
            action={{ label: "Open review queue", href: queuePath, onAction: () => onNavigate(queuePath) }}
          />
        )
      ) : (
        <>
          {(asked || waiting) && <section className="hi-reviews" aria-labelledby="lessons-over"><h2 id="lessons-over">From your lessons and machines</h2><GoOver due={over} onNavigate={onNavigate} /></section>}
          {(snapshot.hasPractice || emptySubject) && (
            <div className="record-filters">
              <ChoiceGroup
                label="Review timing"
                choices={[
                  { value: "due", label: "Due now" },
                  { value: "upcoming", label: "Upcoming" },
                ]}
                value={filter}
                onChange={(filter) => change({ filter, limit: 6 })}
              />
              <SubjectSelector
                value={snapshot.subject}
                subjects={snapshot.subjects}
                onChange={(subject) => change({ subject, limit: 6 })}
              />
            </div>
          )}
          {snapshot.rows.length ? (
            <>
              {due && (
                <section className="record-panel review-batch">
                  <h2>Next review session</h2>
                  <div className="review-size">
                    <RecordAmounts
                      label="Review session size"
                      values={[1, 2, 4] as const}
                      format={(amount) => "Up to " + amount}
                      value={snapshot.size}
                      onChange={(size) => change({ size })}
                    />
                    <RecordAction
                      label={`Start ${snapshot.batch.length} ${snapshot.batch.length === 1 ? "review" : "reviews"}`}
                      href={reviewSessionPath(
                        snapshot.batch.map((item) => item.lesson.id),
                        location,
                      )}
                      onNavigate={onNavigate}
                    />
                  </div>
                  <ol className="record-list" aria-label="Next review session">
                    {snapshot.batch.map(row)}
                  </ol>
                </section>
              )}
              {others.length > 0 && (
                <>
                  <h2>
                    {due ? "Also due" : "Upcoming reviews"} ({snapshot.rows.length - offset})
                  </h2>
                  <ul className="record-list" aria-label={due ? "Also due" : "Upcoming reviews"}>
                    {others.map(row)}
                  </ul>
                </>
              )}
              {limit < snapshot.rows.length && (
                <Button variant="secondary" onClick={() => change({ limit: limit + 6 })}>
                  Show more reviews
                </Button>
              )}
            </>
          ) : (asked || waiting) && !snapshot.hasPractice ? null : (
            <ScreenState
              kind="empty"
              title={
                !snapshot.hasPractice
                  ? "No reviews to show yet"
                  : emptySubject
                    ? "No reviews in this subject"
                    : filter === "due"
                      ? "No reviews due right now"
                      : "No upcoming reviews"
              }
              description={
                !snapshot.hasPractice
                  ? "Finish something, and a day or so later it comes back here as one quick question."
                  : emptySubject
                    ? "Choose another subject to see reviews."
                    : filter === "due"
                      ? "Try a new idea or review early."
                      : "Future reviews will appear here."
              }
              action={
                emptySubject
                  ? { label: "Show all subjects", onAction: () => change({ subject: "All subjects" }) }
                  : filter === "due" && snapshot.upcoming.length
                    ? { label: "See upcoming reviews", onAction: () => change({ filter: "upcoming" }) }
                    : { label: "Choose an idea", href: "/learn", onAction: () => onNavigate("/learn") }
              }
            />
          )}
          {snapshot.unavailable > 0 && (
            <section className="bb-section">
              <h2>Unavailable learning material</h2>
              <p>
                {snapshot.unavailable} practiced {snapshot.unavailable === 1 ? "idea is" : "ideas are"}{" "}
                unavailable in this library. Their records are preserved.
              </p>
              <RecordLink className="bb-text-action" href="/learn?view=material" onNavigate={onNavigate}>
                Open My material
                <ArrowRight size={18} aria-hidden="true" />
              </RecordLink>
            </section>
          )}
          {snapshot.rows.length > 0 && (
            <RecordDetails label="How reviews are ordered">
              <p>{copy.order}</p>
              <p>{copy.scope}</p>
            </RecordDetails>
          )}
        </>
      )}
    </RecordPage>
  );
}
