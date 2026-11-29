import { Kpi, PageHeader, ProgressBar } from "../components/Bits";
import { LessonRow, type RowContext } from "../components/LessonRow";
import { dayRollup, fmtMin, inProgress, overall, planState, studiedToday, upNext } from "../model/selectors";

export function TodayView({ ctx }: { ctx: RowContext }) {
  const { doc } = ctx;
  const all = overall(doc);
  const plan = planState(doc);
  const next = upNext(doc, plan.focusDay);
  const active = inProgress(doc);
  const day = dayRollup(doc, plan.focusDay);
  const today = studiedToday(doc);
  const dayLeft = day.studyMin - day.doneMin;

  const planValue =
    plan.calendarDay == null ? (
      <>Not started</>
    ) : (
      <>
        {plan.calendarDay} / {plan.totalDays}
      </>
    );
  const delta =
    plan.delta == null
      ? plan.calendarDay == null
        ? "The plan clock starts with your first setup."
        : "Everything scheduled is done."
      : plan.delta === 0
        ? "On schedule."
        : plan.delta > 0
          ? `${plan.delta} day${plan.delta === 1 ? "" : "s"} ahead of plan.`
          : `${-plan.delta} day${plan.delta === -1 ? "" : "s"} behind plan.`;

  return (
    <div className="view-scroll">
      <PageHeader
        eyebrow="FESTINA // TODAY"
        title="Make haste slowly"
        subtitle={`${doc.course.title} · ${doc.plan.hoursPerDay} h/day plan`}
      />

      <div className="kpi-grid">
        <Kpi
          label={plan.focusDay != null ? `Day ${plan.focusDay} progress` : "Day progress"}
          value={`${day.pct.toFixed(0)}%`}
          tone="accent"
        />
        <Kpi label="Plan day" value={planValue} tone={plan.delta != null && plan.delta < 0 ? "amber" : undefined} />
        <Kpi label="Left today" value={dayLeft > 0 ? fmtMin(dayLeft) : "—"} />
        <Kpi
          label="Studied today"
          value={today.minutes > 0 ? fmtMin(today.minutes) : "0 min"}
          tone={today.lessons ? "green" : undefined}
        />
        <Kpi label="Day lessons done" value={`${day.done} / ${day.total}`} />
      </div>

      <div className="settings-card" style={{ marginBottom: 16 }}>
        <div className="fl-hero">
          <div>
            <div className="fl-hero-day">{plan.focusDay != null ? `Day ${plan.focusDay}` : "All caught up"}</div>
            <div className="fl-hero-sub">{delta}</div>
          </div>
          <div style={{ width: 260 }}>
            <ProgressBar pct={all.pct} />
            <div className="fl-hero-sub">
              Course {all.pct.toFixed(1)}% · {all.done} / {all.total} lessons · {fmtMin(all.studyMin - all.doneMin)} left
            </div>
          </div>
        </div>
      </div>

      {active.length > 0 && (
        <>
          <div className="fl-section-label">In progress · {active.length}</div>
          <div className="fl-lesson-list">
            {active.map((r, i) => (
              <LessonRow key={r.lesson.id} r={r} idx={i} ctx={ctx} />
            ))}
          </div>
        </>
      )}

      <div className="fl-section-label" style={{ marginTop: active.length ? 18 : 0 }}>
        Up next{plan.focusDay != null ? ` · day ${plan.focusDay}` : ""} · {next.length} item{next.length === 1 ? "" : "s"} ·{" "}
        {fmtMin(next.reduce((a, r) => a + r.lesson.studyMin, 0))}
      </div>
      {next.length === 0 ? (
        <div className="empty-state">Nothing scheduled. Every planned lesson is done.</div>
      ) : (
        <div className="fl-lesson-list">
          {next
            .filter((r) => r.lesson.status !== "in_progress")
            .map((r, i) => (
              <LessonRow key={r.lesson.id} r={r} idx={i} ctx={ctx} />
            ))}
        </div>
      )}
    </div>
  );
}
