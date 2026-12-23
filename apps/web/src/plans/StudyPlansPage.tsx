import { Button } from "../design/components";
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
  planCopy as copy,
  planSessionPath,
  studyPlan,
  studyPlanPath,
  type StudyPlanLocation,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { ScreenState } from "../states/ScreenState";
import "./plans.css";

export function StudyPlansPage({
  location,
  onNavigate,
}: {
  location: StudyPlanLocation;
  onNavigate: (path: string) => void;
}) {
  const { state, lessons, unavailable } = useLearningStore();
  const now = useRecordTime();
  const snapshot = studyPlan(state, lessons, location, now),
    detail = snapshot.detail;
  const limit = location.limit ?? 6;
  function change(next: Partial<StudyPlanLocation>) {
    onNavigate(studyPlanPath({ ...location, ...next }));
  }
  const planning = location.view === "plan";
  return (
    <RecordPage
      className="study-plans-page"
      onNavigate={onNavigate}
      viewKey={location.idea ?? location.view}
      back={
        location.idea
          ? {
              href: studyPlanPath({ ...location, idea: undefined }),
              label: planning ? "Back to study plan" : "Back to recommendations",
            }
          : undefined
      }
      title={
        location.idea ? (detail?.lesson.title ?? "Idea unavailable") : planning ? "Study plan" : "Recommendations"
      }
    >
      {!location.idea && (
        <RecordTabs
          label="Study planning"
          onNavigate={onNavigate}
          items={[
            { href: studyPlanPath({ ...location, view: "plan" }), active: planning, label: "Study plan" },
            {
              href: studyPlanPath({ ...location, view: "recommendations" }),
              active: !planning,
              label: "Recommendations",
            },
          ]}
        />
      )}
      {unavailable.progress ? (
        <RecordUnavailable title="Recommendations unavailable" onNavigate={onNavigate} />
      ) : location.idea ? (
        detail ? (
          <>
            <section className="bb-section">
              <h2>Why this idea</h2>
              <p className="plan-strong">{detail.label}</p>
              <p>{detail.reason}</p>
            </section>
            <section className="bb-section">
              <h2>Your record</h2>
              <p>
                {detail.attempts
                  ? `${detail.attempts} ${detail.attempts === 1 ? "practice" : "practices"} recorded`
                  : "No practice recorded for this idea."}
              </p>
              {detail.dueAt !== undefined && (
                <p>
                  Suggested review date:{" "}
                  {new Date(detail.dueAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              )}
            </section>
            <RecordAction
              label="Practice this idea"
              href={planSessionPath([detail.lesson.id])}
              onNavigate={onNavigate}
            />
            <RecordLink
              className="bb-text-action"
              href={studyPlanPath({ ...location, view: "plan", idea: undefined, anchor: detail.lesson.id })}
              onNavigate={onNavigate}
            >
              Use in a study plan
              <ArrowRight size={18} aria-hidden="true" />
            </RecordLink>
          </>
        ) : (
          <ScreenState
            kind="empty"
            title="This idea is unavailable"
            description="It may be outside the selected subject or no longer in this library. Return to choose an available idea."
            action={{
              label: "View recommendations",
              href: studyPlanPath({ ...location, view: "recommendations", idea: undefined }),
              onAction: () => change({ view: "recommendations", idea: undefined }),
            }}
          />
        )
      ) : (
        <>
          <div className="record-filters">
            {planning && (
              <RecordAmounts
                label="Session time budget"
                values={[2, 5, 10] as const}
                format={(amount) => amount + " min"}
                value={snapshot.minutes}
                onChange={(minutes) => change({ minutes })}
              />
            )}
            <SubjectSelector
              value={snapshot.subject}
              subjects={snapshot.subjects}
              onChange={(subject) => change({ subject, anchor: undefined, limit: 6 })}
            />
          </div>
          {snapshot.missingAnchor && (
            <p role="status">
              The chosen first idea is unavailable in this subject. The plan uses the available recommendations.
            </p>
          )}
          {!snapshot.recommendations.length ? (
            <ScreenState
              kind="empty"
              title="No ideas in this subject"
              description="Choose another subject to prepare a session from the available library."
              action={{
                label: "Show all subjects",
                onAction: () => change({ subject: "All subjects", anchor: undefined }),
              }}
            />
          ) : (
            <>
              {planning && (
                <section className="record-panel plan-summary">
                  <h2>
                    {snapshot.queue.length} {snapshot.queue.length === 1 ? "idea" : "ideas"} in this session
                  </h2>
                  {snapshot.anchor && <p>You chose {snapshot.anchor.lesson.title} first.</p>}
                  <RecordAction
                    label="Start this plan"
                    href={planSessionPath(snapshot.queue.map((item) => item.lesson.id))}
                    onNavigate={onNavigate}
                  />
                </section>
              )}
              <ol
                className={planning ? "record-list bb-ordered" : "record-list"}
                aria-label={planning ? "Planned practice order" : "Recommended ideas"}
              >
                {(planning ? snapshot.queue : snapshot.recommendations.slice(0, limit)).map((item) => (
                  <IdeaLink
                    key={item.lesson.id}
                    title={item.lesson.title}
                    detail={`${item.lesson.subject} · ${item.label}`}
                    label="Why this idea"
                    href={studyPlanPath({ ...location, idea: item.lesson.id })}
                    onNavigate={onNavigate}
                  />
                ))}
              </ol>
              {!planning && limit < snapshot.recommendations.length && (
                <Button variant="secondary" onClick={() => change({ limit: limit + 6 })}>
                  Show more ideas
                </Button>
              )}
            </>
          )}
          {snapshot.recommendations.length > 0 && (
            <RecordDetails label="How ideas are chosen">
              <p>{copy.order}</p>
              <p>{copy.scope}</p>
            </RecordDetails>
          )}
        </>
      )}
    </RecordPage>
  );
}
