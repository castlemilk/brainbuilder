import {
  RecordAction,
  RecordAmounts,
  RecordLink,
  RecordPage,
  RecordDetails,
  RecordUnavailable,
  RecordTabs,
  useRecordTime,
} from "../records/RecordPage";
import { ArrowRight } from "../design/icons/glyphs";
import {
  insightCopy as copy,
  insightsPath,
  learningInsights,
  type InsightsLocation,
} from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { ScreenState } from "../states/ScreenState";
import "./insights.css";

export function InsightsPage({
  location,
  onNavigate,
}: {
  location: InsightsLocation;
  onNavigate: (path: string) => void;
}) {
  const { state, lessons, unavailable } = useLearningStore();
  const now = useRecordTime();
  const range = location.range ?? 7;
  const snapshot = learningInsights(state, lessons, range, now);
  const next = snapshot.due
    ? { label: "Review ideas", href: "/reviews" }
    : { label: "Choose an idea", href: "/learn" };
  const metric = snapshot.statistics.find((item) => item.id === location.metric);
  const actionPath =
      metric?.action === "activity"
        ? "/activity/history"
        : metric?.action === "progress"
          ? "/progress"
          : "/learn",
    actionLabel =
      metric?.action === "activity"
        ? "View activity history"
        : metric?.action === "progress"
          ? "View practice"
          : "Choose an idea";
  return (
    <RecordPage
      className="insights-page"
      onNavigate={onNavigate}
      viewKey={location.metric ?? location.view}
      back={
        location.metric
          ? { href: insightsPath({ view: "statistics", range }), label: "Back to statistics" }
          : undefined
      }
      title={
        location.metric
          ? (metric?.title ?? "Statistic")
          : location.view === "statistics"
            ? "Statistics"
            : "Learning insights"
      }
    >
      {!location.metric && (
        <RecordTabs
          label="Learning insights"
          onNavigate={onNavigate}
          items={[
            {
              href: insightsPath({ view: "insights", range }),
              active: location.view === "insights",
              label: "Insights",
            },
            {
              href: insightsPath({ view: "statistics", range }),
              active: location.view === "statistics",
              label: "Statistics",
            },
          ]}
        />
      )}
      {unavailable.progress ? (
        <RecordUnavailable title="Insights unavailable" onNavigate={onNavigate} />
      ) : location.metric ? (
        metric ? (
          <>
            <p className="insight-record">{metric.recordLabel}</p>
            <section className="bb-section">
              <h2>How it counts</h2>
              <p>{metric.meaning}</p>
            </section>
            <section className="bb-section">
              <h2>What this includes</h2>
              <p>{metric.coverage}</p>
            </section>
            <RecordAction label={actionLabel} href={actionPath} onNavigate={onNavigate} />
            {metric.action !== "activity" && (
              <RecordLink className="bb-text-action" href="/activity/history" onNavigate={onNavigate}>
                View activity history
                <ArrowRight size={18} aria-hidden="true" />
              </RecordLink>
            )}
          </>
        ) : (
          <ScreenState
            kind="error"
            title="Statistic unavailable"
            description="Return to Statistics to choose a recorded figure."
            action={{
              label: "Open statistics",
              href: insightsPath({ view: "statistics", range }),
              onAction: () => onNavigate(insightsPath({ view: "statistics", range })),
            }}
          />
        )
      ) : location.view === "statistics" ? (
        <>
          {!snapshot.hasRecords && (
            <p>No practice has been recorded yet. These figures start with your first completed idea.</p>
          )}
          <ul className="record-list insight-statistics">
            {snapshot.statistics.map((item) => (
              <li key={item.id}>
                <RecordLink
                  className="record-row"
                  href={insightsPath({ view: "statistics", range, metric: item.id })}
                  onNavigate={onNavigate}
                >
                  <h2>{item.title}</h2>
                  <span>{item.value}</span>
                  <ArrowRight size={20} aria-hidden="true" />
                </RecordLink>
              </li>
            ))}
          </ul>
          <RecordAction label="View activity history" href="/activity/history" onNavigate={onNavigate} />
        </>
      ) : (
        <>
          <RecordAmounts
            label="Insight period"
            values={[7, 30] as const}
            format={(amount) => "Last " + amount + " days"}
            value={range}
            onChange={(range) => onNavigate(insightsPath({ view: "insights", range }))}
          />
          <p>{snapshot.dateSpan}</p>
          {snapshot.learningDays ? (
            <>
              <h2 className="insight-summary">
                {snapshot.learningDays} of {range} days with recorded practice
              </h2>
              <p className="insight-record">{snapshot.practiceLabel}.</p>
              <section className="bb-section">
                <h2>Practice by date</h2>
                <ul className="insight-bars" aria-label="Recorded practice by date">
                  {snapshot.rows.map((row) => (
                    <li
                      key={row.start}
                      aria-label={`${row.accessibleLabel}. ${row.value} ${row.count === 1 ? "practice" : "practices"}`}
                    >
                      <div className="insight-bar-label">
                        <span>{row.label}</span>
                        <span>{row.value}</span>
                      </div>
                      <div className="insight-bar-track" aria-hidden="true">
                        <span style={{ width: `${row.fraction * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
                {!snapshot.exact && <p>{copy.minimum}</p>}
              </section>
            </>
          ) : (
            <ScreenState
              kind="empty"
              title={snapshot.hasRecords ? "No practice in this period" : "Your insights start with practice"}
              description={
                snapshot.hasRecords
                  ? "Find older records in Statistics."
                  : "Complete an idea’s checks and rate your confidence to see your first result."
              }
              action={{ ...next, onAction: () => onNavigate(next.href) }}
              secondary={
                snapshot.hasRecords
                  ? {
                      label: "Open statistics",
                      href: insightsPath({ view: "statistics", range }),
                      onAction: () => onNavigate(insightsPath({ view: "statistics", range })),
                    }
                  : undefined
              }
            />
          )}
          {snapshot.learningDays > 0 && <RecordAction {...next} onNavigate={onNavigate} />}
        </>
      )}
      {!location.metric && !unavailable.progress && snapshot.hasRecords && (
        <RecordDetails label="About these numbers">
          {location.view === "statistics" ? (
            <p>{copy.records}</p>
          ) : (
            range === 30 && <p>Dates are grouped in blocks of up to seven days.</p>
          )}
          <p>{copy.scope}</p>
          <p>{copy.local}</p>
        </RecordDetails>
      )}
    </RecordPage>
  );
}
