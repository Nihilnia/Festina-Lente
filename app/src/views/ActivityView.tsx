import { useState } from "react";
import { CloudUpload, RefreshCw } from "lucide-react";
import { Kpi, PageHeader, ProgressBar } from "../components/Bits";
import type { OpView } from "../components/OpStepper";
import type { ProgressDoc } from "../model/progress";
import { fmtDateTime, fmtDay, fmtMin, lessonLabel, notesUrl, recentActivity, studyByDay, studyTotals } from "../model/selectors";
import type { CommitEntry } from "../platform/types";

interface ActivityProps {
  doc: ProgressDoc;
  desktop: boolean;
  commits: CommitEntry[] | null;
  commitsError: string | null;
  ops: OpView[];
  pendingPushes: number;
  busy: boolean;
  onRefresh: () => void;
  onRetryPush: () => void;
  onShowOp: (op: OpView) => void;
}

export function ActivityView(p: ActivityProps) {
  return p.desktop ? <DesktopActivity {...p} /> : <WebActivity doc={p.doc} />;
}

function DesktopActivity({ doc, commits, commitsError, ops, pendingPushes, busy, onRefresh, onRetryPush, onShowOp }: ActivityProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="view-scroll">
      <PageHeader
        eyebrow="FESTINA // ACTIVITY"
        title="Activity"
        subtitle="Festina Lente and Nihil commits from git log, plus this session's operations."
        actions={
          <>
            {pendingPushes > 0 && (
              <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={onRetryPush}>
                <CloudUpload size={13} /> Push {pendingPushes} pending
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={onRefresh}>
              <RefreshCw size={13} /> Refresh
            </button>
          </>
        }
      />

      <StudyTime doc={doc} />

      {ops.length > 0 && (
        <>
          <div className="fl-section-label">This session</div>
          <div className="fl-lesson-list" style={{ marginBottom: 16 }}>
            {ops.map((op) => {
              const tone = op.running ? "status-drift" : op.result?.ok ? "status-ok" : "status-warn";
              return (
                <button
                  key={op.opId}
                  type="button"
                  className={`list-card ${tone}`}
                  onClick={() => onShowOp(op)}
                  title="Show the step log"
                >
                  <div className="list-card-top">
                    <span className="list-card-name">{op.title}</span>
                    <span className={`status-badge ${op.running ? "drift" : op.result?.ok ? "ok" : "error"}`}>
                      {op.running ? "running" : op.result?.ok ? op.result.push : "failed"}
                    </span>
                  </div>
                  <div className="list-card-sub">
                    {fmtDateTime(op.startedAt)}
                    {op.result?.error ? ` · ${op.result.error}` : ""}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="fl-section-label">Commits</div>
      {commitsError && <div className="alert-strip warn selectable">{commitsError}</div>}
      {!commits && !commitsError && <div className="empty-state">Reading git log…</div>}
      {commits && commits.length === 0 && <div className="empty-state">No Festina Lente or Nihil commits yet.</div>}
      {commits?.map((c) => (
        <div
          key={c.sha}
          className="fl-commit"
          onClick={() => setExpanded(expanded === c.sha ? null : c.sha)}
          style={{ cursor: c.body ? "pointer" : undefined }}
        >
          <code className="selectable">{c.sha.slice(0, 7)}</code>
          <span className="fl-commit-date">{fmtDateTime(c.date)}</span>
          <span className="fl-commit-subject selectable" title={c.subject}>
            {c.subject}
          </span>
          <span className={`status-badge ${c.pushed ? "ok" : "warn"}`} style={{ fontSize: 9.5, padding: "1px 6px" }}>
            {c.pushed ? "pushed" : "local"}
          </span>
          {expanded === c.sha && c.body && <div className="fl-commit-body selectable">{c.body}</div>}
        </div>
      ))}
    </div>
  );
}

function WebActivity({ doc }: { doc: ProgressDoc }) {
  const events = recentActivity(doc, 60);
  return (
    <div className="view-scroll">
      <PageHeader eyebrow="FESTINA // ACTIVITY" title="Activity" subtitle="Study time per day, plus recently started and completed lessons." />
      <StudyTime doc={doc} />
      <div className="fl-section-label">Lessons</div>
      {events.length === 0 && <div className="empty-state">No lessons started yet.</div>}
      {events.map((e) => (
        <div key={`${e.kind}-${e.ref.lesson.id}`} className="fl-commit">
          <code>{lessonLabel(e.ref.lesson)}</code>
          <span className="fl-commit-date">{fmtDateTime(e.at)}</span>
          <a className="fl-commit-subject" href={notesUrl(doc, e.ref.lesson)} target="_blank" rel="noreferrer">
            S{e.ref.section.number} · {e.ref.lesson.title}
          </a>
          <span className={`status-badge ${e.kind === "done" ? "ok" : "drift"}`} style={{ fontSize: 9.5, padding: "1px 6px" }}>
            {e.kind}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Study time per day: Setup → Done span of each completed lesson, overlaps merged (see studyByDay). */
function StudyTime({ doc }: { doc: ProgressDoc }) {
  const days = studyByDay(doc);
  const totals = studyTotals(days);
  const shown = days.slice(0, 14);
  const max = Math.max(1, ...shown.map((d) => d.minutes));
  return (
    <>
      <div className="fl-section-label">Study time</div>
      {days.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 16 }}>
          No lessons done yet. Time counts from Setup to Done.
        </div>
      ) : (
        <>
          <div className="kpi-grid fl-kpi-3">
            <Kpi label="Total studied" value={fmtMin(totals.minutes)} tone="accent" />
            <Kpi label="Study days" value={totals.days} />
            <Kpi label="Avg per day" value={fmtMin(totals.avg)} />
          </div>
          <div className="fl-study-days">
            {shown.map((d) => (
              <div
                key={d.date}
                className="fl-study-day"
                title={d.lessons.map((r) => `S${r.section.number} · ${lessonLabel(r.lesson)} ${r.lesson.title}`).join("\n")}
              >
                <span className="fl-study-date">{fmtDay(d.date)}</span>
                <ProgressBar pct={(d.minutes / max) * 100} />
                <span className="fl-study-min">{fmtMin(d.minutes)}</span>
                <span className="fl-study-meta">
                  {d.lessons.length} lesson{d.lessons.length === 1 ? "" : "s"} · plan {fmtMin(d.plannedMin)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
