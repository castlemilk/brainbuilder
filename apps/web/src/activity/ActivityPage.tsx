import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Circle } from "../design/icons/glyphs";
import {
  activityCalendar,
  activityCopy as copy,
  activityDateLabel,
  activityPath,
  practiceDay,
  validActivityDate,
  type ActivityLocation,
} from "@brainbuilder/learning-model";
import { dayOf } from "@brainbuilder/learning-model";
import { useLearningStore } from "../adaptive/store";
import { useHistory } from "../records/history";
import { DoneList } from "../records/HistoryViews";
import { Button, ChoiceGroup } from "../design/components";
import {
  RecordAction,
  RecordLink,
  RecordPage,
  RecordDetails,
  RecordUnavailable,
  RecordTabs,
  useRecordTime,
} from "../records/RecordPage";
import { ScreenState } from "../states/ScreenState";
import "./activity.css";

type Calendar = ReturnType<typeof activityCalendar>;
type Props = { location: ActivityLocation; onNavigate: (path: string) => void };

function MonthPicker({ calendar, onMonth }: { calendar: Calendar; onMonth: (month: string) => void }) {
  return (
    <div className="activity-picker">
      <div className="activity-month">
        <Button
          variant="secondary"
          aria-label="Previous month"
          disabled={!calendar.canPrevious}
          onClick={() => onMonth(calendar.previous)}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </Button>
        <h2 aria-live="polite">{calendar.monthLabel}</h2>
        <Button
          variant="secondary"
          aria-label="Next month"
          disabled={!calendar.canNext}
          onClick={() => onMonth(calendar.next)}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </Button>
      </div>
      <Button
        variant="quiet"
        disabled={calendar.month === calendar.currentMonth}
        onClick={() => onMonth(calendar.currentMonth)}
      >
        Current month
      </Button>
    </div>
  );
}

function MonthCalendar({ calendar, location, onNavigate }: Props & { calendar: Calendar }) {
  const grid = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(() => window.innerWidth < 384);
  // Size to the actual column. Each of the seven dates must remain a full touch target.
  useEffect(() => {
    const node = grid.current;
    if (!node) return;
    const resize = () => {
      const width = node.getBoundingClientRect().width;
      if (width) setCompact(width < 7 * 48);
    };
    resize();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(resize);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  function dayLink(value: Calendar["days"][number]) {
    const dateLabel = activityDateLabel(value.date);
    const number = Number(value.date.slice(8));
    if (value.future)
      return compact ? null : (
        <button
          key={value.date}
          type="button"
          disabled
          className="activity-date"
          aria-label={`${dateLabel}. Future date`}
        >
          {number}
        </button>
      );
    const href = activityPath({ ...location, date: value.date });
    return (
      <RecordLink
        key={value.date}
        href={href}
        onNavigate={onNavigate}
        aria-label={`Open ${dateLabel}. ${value.countLabel}. ${value.status}`}
        aria-current={value.today ? "date" : undefined}
        className={`${compact ? "activity-date-row" : "activity-date"}${value.practiced ? " has-practice" : ""}`}
      >
        {compact ? (
          <>
            <span>
              {dateLabel}
              {value.today ? " · Today" : ""}
            </span>
            {value.practiced && <span>{value.countLabel}</span>}
          </>
        ) : (
          <>
            <span>{number}</span>
            {value.practiced ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <Circle size={16} aria-hidden="true" />
            )}
          </>
        )}
      </RecordLink>
    );
  }

  return (
    <div className="activity-calendar">
      <div className="activity-calendar-container" ref={grid}>
        {compact ? (
          <>
            <p>Dates in this month</p>
            <div className="activity-date-list">{calendar.days.map(dayLink)}</div>
          </>
        ) : (
          <>
            <div className="activity-grid" role="group" aria-label={`${calendar.monthLabel} calendar`}>
              <div className="activity-weekdays" aria-hidden="true">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
              {Array.from({ length: calendar.leading }, (_, i) => (
                <span key={i} aria-hidden="true" />
              ))}
              {calendar.days.map(dayLink)}
            </div>
          </>
        )}
      </div>
      <div className="activity-key">
        <p className="activity-summary">
          {calendar.monthHistory.length} recorded learning {calendar.monthHistory.length === 1 ? "day" : "days"}{" "}
          this month
        </p>
        {!compact && <p>Check marks show days you practiced.</p>}
      </div>
    </div>
  );
}

export function ActivityPage({ location, onNavigate }: Props) {
  const { state, unavailable } = useLearningStore();
  const now = useRecordTime();
  const { done } = useHistory(now);
  const [shown, setShown] = useState(20);
  const calendar = activityCalendar(state, location.month, now);
  const context = { view: location.view, month: calendar.month, scope: location.scope };
  const date = location.date;
  const day = date && validActivityDate(date) && date <= calendar.today ? practiceDay(state, date) : undefined;
  const finished = done.filter((one) => one.at && dayOf(one.at) === date);
  const history = location.scope === "month" ? calendar.monthHistory : calendar.history;
  const visible = history.slice(0, shown);
  useEffect(() => setShown(20), [calendar.month, location.scope]);
  function navigate(next: Partial<ActivityLocation>) {
    onNavigate(activityPath({ ...context, ...next }));
  }
  const showCalendar = location.view === "calendar";
  const detailsBack = {
    href: activityPath(context),
    label: showCalendar ? "Back to calendar" : "Back to history",
  };
  return (
    <RecordPage
      className="activity-page"
      onNavigate={onNavigate}
      viewKey={date ?? location.view}
      back={date ? detailsBack : undefined}
      title={
        date
          ? day
            ? activityDateLabel(date)
            : "Day record"
          : showCalendar
            ? "Learning calendar"
            : "Activity history"
      }
    >
      {!date && (
        <RecordTabs
          label="Learning activity"
          onNavigate={onNavigate}
          items={[
            { href: activityPath({ ...context, view: "calendar" }), label: "Calendar", active: showCalendar },
            { href: activityPath({ ...context, view: "history" }), label: "History", active: !showCalendar },
          ]}
        />
      )}
      {unavailable.progress ? (
        <RecordUnavailable title="Activity unavailable" onNavigate={onNavigate} />
      ) : date ? (
        day ? (
          <>
            <h2>{day.practiced ? `${day.countLabel} recorded` : "No practice recorded"}</h2>
            {!day.exact && <p>{copy.legacy}</p>}
            {finished.length > 0 && <section className="bb-section"><h2>Finished that day</h2><DoneList items={finished} onNavigate={onNavigate} /></section>}
            <RecordAction label="See your progress" href="/progress" onNavigate={onNavigate} />
            <RecordLink className="bb-text-action" href="/goals" onNavigate={onNavigate}>
              View daily goals
              <ArrowRight size={18} aria-hidden="true" />
            </RecordLink>
          </>
        ) : (
          <ScreenState
            kind="error"
            title="Day unavailable"
            description="Choose a valid date up to today to open its recorded activity."
            action={{ label: "Open calendar", href: "/activity", onAction: () => onNavigate("/activity") }}
          />
        )
      ) : (
        <>
          {!showCalendar && (
            <ChoiceGroup
              label="Filter history"
              choices={[
                { value: "all", label: "All recorded" },
                { value: "month", label: "Selected month" },
              ]}
              value={location.scope ?? "all"}
              onChange={(scope) => navigate({ scope })}
            />
          )}
          {(showCalendar || location.scope === "month") && (
            <MonthPicker calendar={calendar} onMonth={(month) => navigate({ month })} />
          )}
          {showCalendar ? (
            <MonthCalendar calendar={calendar} location={context} onNavigate={onNavigate} />
          ) : history.length ? (
            <>
              <p className="activity-summary" aria-live="polite">
                Showing {visible.length} of {history.length} recorded learning days
                {location.scope === "month" ? " in this month" : ""}.
              </p>
              <ul className="record-list">
                {visible.map((value) => (
                  <li key={value.date}>
                    <RecordLink
                      className="record-row"
                      href={activityPath({ ...context, date: value.date })}
                      onNavigate={onNavigate}
                    >
                      <div className="record-row-copy">
                        <h2>{activityDateLabel(value.date)}</h2>
                        <span>{value.countLabel}</span>
                      </div>
                      <ArrowRight size={20} aria-hidden="true" />
                    </RecordLink>
                  </li>
                ))}
              </ul>
              {shown < history.length && (
                <Button variant="secondary" onClick={() => setShown((n) => n + 20)}>
                  Show more days
                </Button>
              )}
            </>
          ) : (
            <ScreenState
              kind="empty"
              title={location.scope === "month" ? "No recorded days this month" : "No recorded learning days"}
              description={
                location.scope === "month"
                  ? "Choose another month or practice today."
                  : "Finish anything, or go back over it, and the day goes on here."
              }
              action={{ label: "Choose an idea", href: "/learn", onAction: () => onNavigate("/learn") }}
            />
          )}
        </>
      )}
      {!unavailable.progress && (!date || day) && (
        <RecordDetails label="How activity is recorded">
          <p>Finishing something counts, and so does going back over it. Scrolling For you doesn’t.</p>
          <p>{copy.retention}</p>
        </RecordDetails>
      )}
    </RecordPage>
  );
}
