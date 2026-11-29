import { useEffect, useState } from "react";
import { CheckCircle2, GitCommitHorizontal } from "lucide-react";
import type { LessonRef } from "../model/progress";
import { lessonLabel } from "../model/selectors";
import type { DesktopApi, DonePreview } from "../platform/types";
import { Modal } from "./Modal";

interface DoneDialogProps {
  api: DesktopApi;
  r: LessonRef;
  onCancel: () => void;
  onConfirm: (title: string, description: string) => void;
}

/** "Done" commit dialog: Nihil: <Title> + body, staged paths from a dry-run git status. */
export function DoneDialog({ api, r, onCancel, onConfirm }: DoneDialogProps) {
  const [title, setTitle] = useState(`S${r.section.number} · ${lessonLabel(r.lesson)} - ${r.lesson.title}`);
  const [description, setDescription] = useState("");
  const [preview, setPreview] = useState<DonePreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .donePreview(r.lesson.id)
      .then((p) => alive && setPreview(p))
      .catch((e) => alive && setPreviewError(String(e)));
    return () => {
      alive = false;
    };
  }, [api, r.lesson.id]);

  const clean = title.trim();
  const blocked = (preview?.blocked.length ?? 0) > 0;
  const canSubmit = clean.length > 0 && !blocked;
  const submit = () => canSubmit && onConfirm(clean, description.trim());

  return (
    <Modal eyebrow={`SECTION ${r.section.number} // DONE`} title="Mark lesson done" icon={<CheckCircle2 size={16} />} onClose={onCancel}>
      <form
        className="release-modal-body"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            submit();
          }
        }}
      >
        <label className="release-form-row">
          <span className="run-label">Title</span>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus maxLength={120} />
        </label>
        <label className="release-form-row">
          <span className="run-label">Description</span>
          <textarea
            className="textarea"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What you built or learned (optional)"
          />
        </label>

        <div className="release-form-row">
          <span className="run-label">
            <GitCommitHorizontal size={12} /> Commit preview
          </span>
          <div className="fl-commit-preview selectable">
            {`Nihil: ${clean || "…"}`}
            {description.trim() ? `\n\n${description.trim()}` : ""}
          </div>
        </div>

        <div className="release-form-row">
          <span className="run-label">Staged paths (section folder + progress.json)</span>
          {previewError && <div className="alert-strip warn selectable">{previewError}</div>}
          {!preview && !previewError && <div className="fl-hint">Checking git status…</div>}
          {preview && (
            <>
              <div className="fl-paths selectable">
                {preview.paths.length === 0 && <div>progress.json (status → done)</div>}
                {preview.paths.map((p) => (
                  <div key={p.path} title={p.path}>
                    <span className="st">{p.status}</span>
                    {p.path}
                  </div>
                ))}
              </div>
              <span className="fl-hint">
                {preview.onlyProgress
                  ? "Only progress.json changed: no lesson files were edited."
                  : `${preview.paths.length} changed path${preview.paths.length === 1 ? "" : "s"} under ${preview.sectionDir}.`}
              </span>
              {blocked && (
                <div className="alert-strip warn selectable">
                  Blocked by the pre-commit guard: {preview.blocked.join(", ")}
                </div>
              )}
            </>
          )}
        </div>

        <div className="release-modal-foot">
          <span className="run-note">Ctrl+Enter commits · Esc cancels</span>
          <div className="fl-inline-actions">
            <button type="button" className="btn btn-sm" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-sm btn-primary" disabled={!canSubmit}>
              Commit & push
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
