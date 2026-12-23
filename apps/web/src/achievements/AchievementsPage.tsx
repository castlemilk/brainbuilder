import { ActionLink, ChoiceGroup } from "../design/components";
import { RecordLink, RecordPage, RecordDetails, RecordUnavailable } from "../records/RecordPage";
import { ArrowRight, CheckCircle2, Circle } from "../design/icons/glyphs";
import {
  achievementCopy,
  achievementFilters,
  achievementSnapshot,
  filterMilestones,
  type AchievementFilter,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { ScreenState } from "../states/ScreenState";
import "./achievements.css";

export function AchievementsPage({
  milestoneId,
  filter = "all",
  onNavigate,
}: {
  milestoneId?: string;
  filter?: AchievementFilter;
  onNavigate: (path: string) => void;
}) {
  const { state, unavailable } = useLearningStore();
  const snapshot = achievementSnapshot(state),
    milestone = snapshot.milestones.find((m) => m.id === milestoneId);
  const listPath = `/achievements${filter === "all" ? "" : `?filter=${filter}`}`;
  const rows = filterMilestones(snapshot.milestones, filter);
  return (
    <RecordPage
      className="achievements-page"
      title={milestone?.title ?? "Achievements"}
      viewKey={milestoneId}
      back={milestoneId ? { href: listPath, label: "All achievements" } : undefined}
      onNavigate={onNavigate}
    >
      {unavailable.progress ? (
        <RecordUnavailable title="Milestones unavailable" onNavigate={onNavigate} />
      ) : milestoneId ? (
        milestone ? (
          <>
            <p className="milestone-status">
              {milestone.earned ? (
                <CheckCircle2 size={23} aria-hidden="true" />
              ) : (
                <Circle size={23} aria-hidden="true" />
              )}
              {milestone.status}
            </p>
            <div className="milestone-measure">
              <p>{milestone.progressLabel}</p>
              <progress
                className="record-meter"
                aria-label={`${milestone.title} milestone`}
                max={milestone.target}
                value={milestone.progress}
              />
            </div>
            <section className="bb-section">
              <h2>How it counts</h2>
              <p>{milestone.criterion}</p>
            </section>
            <section className="bb-section">
              <h2>Your recorded activity</h2>
              <p>{milestone.activityLabel}</p>
            </section>
            <ActionLink href={milestone.earned ? "/progress" : "/learn"} onNavigate={onNavigate}>
              {milestone.earned ? "View practice" : "Choose an idea"}
              <ArrowRight size={19} aria-hidden="true" />
            </ActionLink>
          </>
        ) : (
          <ScreenState
            kind="error"
            title="Milestone unavailable"
            description="This milestone could not be found. Return to your achievements to choose another."
            action={{
              label: "Show all achievements",
              href: "/achievements",
              onAction: () => onNavigate("/achievements"),
            }}
          />
        )
      ) : (
        <>
          <p className="achievement-summary">
            {snapshot.earned} of {snapshot.total} milestones reached
          </p>
          <ChoiceGroup
            label="Filter achievements"
            value={filter}
            choices={achievementFilters.map(({ id, label }) => ({ value: id, label }))}
            onChange={(next) => onNavigate(next === "all" ? "/achievements" : `/achievements?filter=${next}`)}
          />
          {rows.length ? (
            <ul className="record-list">
              {rows.map((row) => {
                const path = `/achievements/${row.id}${filter === "all" ? "" : `?filter=${filter}`}`;
                return (
                  <li key={row.id}>
                    <RecordLink href={path} onNavigate={onNavigate} className="record-row">
                      <span className="achievement-symbol" aria-hidden="true">
                        {row.earned ? <CheckCircle2 size={25} /> : <Circle size={25} />}
                      </span>
                      <div className="record-row-copy">
                        <h2>{row.title}</h2>
                        <span className="sr-only">{row.status}</span>
                        <span>{row.progressLabel}</span>
                      </div>
                      <ArrowRight size={20} aria-hidden="true" />
                    </RecordLink>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ScreenState
              kind="empty"
              title={filter === "earned" ? "No achievements yet" : "These milestones are reached"}
              description={
                filter === "earned"
                  ? "Complete one idea’s checks and rate your confidence to earn your first milestone."
                  : "You can revisit any idea."
              }
              action={{
                label: filter === "earned" ? "Choose an idea" : "Review an idea",
                href: "/learn",
                onAction: () => onNavigate("/learn"),
              }}
              secondary={{ label: "Show all milestones", onAction: () => onNavigate("/achievements") }}
            />
          )}
        </>
      )}
      {!unavailable.progress && !milestoneId && (
        <RecordDetails label="What counts toward a milestone">
          <p>{achievementCopy.scope}</p>
          <p>{achievementCopy.local}</p>
        </RecordDetails>
      )}
    </RecordPage>
  );
}
