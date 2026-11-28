import { useEffect, useRef } from "react";
import { Check, RefreshCw, Workflow, X } from "lucide-react";
import type { OpLine, OpResult, OpStep } from "../platform/types";
import { Modal } from "./Modal";

export interface OpView {
  opId: number;
  title: string;
  steps: OpStep[];
  lines: OpLine[];
  running: boolean;
  result: OpResult | null;
  startedAt: string;
}

/** Brain's release stepper, reused for every setup / done / push operation. */
export function OpStepper({ op, onClose }: { op: OpView; onClose: () => void }) {
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [op.lines.length]);

  const failed = op.steps.find((s) => s.status === "failed");

  return (
    <Modal
      eyebrow="FESTINA // OPERATION"
      title={op.title}
      icon={<Workflow size={16} />}
      onClose={onClose}
      dismissable={!op.running}
      wide
    >
      <div className="release-modal-body">
        <div className="release-stepper" role="list">
          {op.steps.map((s) => (
            <div key={s.id} className={`release-step-pill ${s.status}`} role="listitem" title={s.detail ?? undefined}>
              {s.status === "running" ? (
                <RefreshCw size={11} className="spin" />
              ) : s.status === "done" ? (
                <Check size={11} />
              ) : s.status === "failed" ? (
                <X size={11} />
              ) : (
                <span className="release-step-dot" />
              )}
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {op.result?.ok && (
          <div className="release-success-banner">
            <strong>Finished</strong>
            <span className="release-meta-sub selectable">
              {op.result.push === "pushed"
                ? "Committed and pushed to GitHub."
                : op.result.push === "local"
                  ? `Committed locally. ${op.result.pushMessage ?? "Push pending."}`
                  : "Nothing to commit."}
            </span>
          </div>
        )}
        {op.result && !op.result.ok && (
          <div className="alert-strip warn selectable">
            {failed ? `${failed.label}: ` : ""}
            {op.result.error ?? "Operation failed"}
          </div>
        )}

        <div ref={logRef} className="run-log release-log selectable" role="log" style={{ maxHeight: 280 }}>
          {op.lines.length === 0 && <div className="run-line info">Waiting for output…</div>}
          {op.lines.map((l) => (
            <div key={l.id} className={`run-line ${l.stream === "err" ? "err" : l.stream === "info" ? "info" : ""}`}>
              {l.text}
            </div>
          ))}
        </div>

        <div className="release-modal-foot">
          <span className="run-note">{op.running ? "Running… other actions are paused." : "Esc closes this window."}</span>
          <button type="button" className="btn btn-sm" onClick={onClose} disabled={op.running}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
