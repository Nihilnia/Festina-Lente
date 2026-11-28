import { Kpi, PageHeader, ProgressBar } from "../components/Bits";
import { LessonRow, type RowContext } from "../components/LessonRow";
import { doneThisWeek, fmtMin, inProgress, overall, planState, upNext } from "../model/selectors";

export function TodayView({ ctx }: { ctx: RowContext }) {
  const { doc } = ctx;
  const all = overall(doc);
  const plan = planState(doc);
  const next = upNext(doc, plan.focusDay);
  const active = inProgress(doc);
  const week = doneThisWeek(doc);
  const hoursLeft = fmtMin(all.studyMin - all.doneMin);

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
        <Kpi label="Overall" value={`${all.pct.toFixed(1)}%`} tone="accent" />
        <Kpi label="Plan day" value={planValue} tone={plan.delta != null && plan.delta < 0 ? "amber" : undefined} />
        <Kpi label="Hours left" value={hoursLeft} />
        <Kpi label="Done this week" value={week.length} tone={week.length ? "green" : undefined} />
        <Kpi label="Lessons done" value={`${all.done} / ${all.total}`} />
      </div>

      <div className="settings-card" style={{ marginBottom: 16 }}>
        <div className="fl-hero">
          <div>
            <div className="fl-hero-day">{plan.focusDay != null ? `Day ${plan.focusDay}` : "All caught up"}</div>
            <div className="fl-hero-sub">{delta}</div>
          </div>
          <div style={{ width: 220 }}>
            <ProgressBar pct={all.pct} />
            <div className="fl-hero-sub">
              {fmtMin(all.doneMin)} of {fmtMin(all.studyMin)} studied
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
