import type { ComponentType } from "react";
import {
  BookOpenText,
  Check,
  Code2,
  Dumbbell,
  ExternalLink,
  FileText,
  FolderOpen,
  FolderPlus,
  NotebookPen,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Star,
} from "lucide-react";
import type { Lesson, LessonKind, LessonRef, ProgressDoc } from "../model/progress";
import { fmtDate, fmtDuration, fmtMin, lessonLabel, notesUrl } from "../model/selectors";
import type { DesktopApi, OpenTarget } from "../platform/types";
import { HoverTip } from "./HoverTip";
import { TierPill } from "./TierPill";

const KIND_ICON: Record<LessonKind, ComponentType<{ size?: number }>> = {
  video: PlayCircle,
  article: FileText,
  exercise: Dumbbell,
  supplement: Sparkles,
};

/** Everything a row needs to act; null `api` means the read-only web build (no actions rendered). */
export interface RowContext {
  doc: ProgressDoc;
  api: DesktopApi | null;
  existing: Set<string>;
  busy: boolean;
  onSetup: (ref: LessonRef) => void;
  onDone: (ref: LessonRef) => void;
  onOpen: (ref: LessonRef, target: OpenTarget) => void;
  onOpenUrl: (url: string) => void;
}

type RowState = "new" | "resume" | "working" | "done";

export function rowState(l: Lesson, existing: Set<string>): RowState {
  if (l.status === "done") return "done";
  const created = existing.has(l.repoDir);
  if (l.status === "in_progress" && created) return "working";
  if (created || l.status === "in_progress") return "resume";
  return "new";
}

function primaryOpen(l: Lesson): { target: OpenTarget; label: string; icon: ComponentType<{ size?: number }> } {
  if (l.kind === "video") return { target: "video", label: "Watch", icon: PlayCircle };
  if (l.kind === "article") return { target: "lecture", label: "Open lecture", icon: BookOpenText };
  return { target: "task", label: "Open task", icon: NotebookPen };
}

function stripe(l: Lesson, state: RowState) {
  if (l.tier === "skip" && state === "new") return "status-muted";
  if (state === "done") return "status-ok";
  if (state === "working" || state === "resume") return "status-drift";
  return "";
}

function tooltip(l: Lesson) {
  const parts = [l.rationale];
  if (l.task) parts.push(`Task: ${l.task}`);
  const files = l.source.filter((s) => s.dest).map((s) => s.file);
  if (files.length) parts.push(`Files: ${files.join(", ")}`);
  return parts.join("\n");
}

export function LessonRow({ r, idx, ctx }: { r: LessonRef; idx: number; ctx: RowContext }) {
  const { lesson: l } = r;
  const state = rowState(l, ctx.existing);
  const KindIcon = KIND_ICON[l.kind];
  const dur = fmtDuration(l.durationSec);
  const project = l.project.role !== "none" && l.project.id ? l.project : null;
  const sandbox =
    l.project.role === "introduces" && l.project.starter?.type === "external" ? l.project.starter.url : undefined;
  const open = primaryOpen(l);
  const OpenIcon = open.icon;
  const showNotesLink = !ctx.api && (l.status === "done" || l.status === "in_progress");

  return (
    <div
      className={`repo-card fl-lesson-row ${stripe(l, state)} ${l.tier === "skip" ? "is-skip" : ""}`}
      style={{ animationDelay: `${Math.min(idx * 25, 220)}ms` }}
    >
      <span className="fl-lesson-num">{lessonLabel(l)}</span>

      <div className="repo-identity">
        <div className="repo-name-row">
          <TierPill doc={ctx.doc} tier={l.tier} speed={l.speed} />
          <KindIcon size={13} />
          <HoverTip text={tooltip(l)}>
            <span className="repo-name selectable">{l.title}</span>
          </HoverTip>
        </div>
        <div className="fl-lesson-rationale">{l.rationale}</div>
      </div>

      <div className="fl-lesson-meta">
        <span>
          {[dur, fmtMin(l.studyMin), l.day != null ? `D${l.day}` : null].filter(Boolean).join(" · ")}
        </span>
        {project && (
          <span title={project.role === "introduces" ? "Starts this project" : "Continues this project"}>
            {project.role === "introduces" ? <Star size={10} /> : "↳"} {project.id}
          </span>
        )}
        {state === "done" && l.completedAt && <span>Done {fmtDate(l.completedAt)}</span>}
      </div>

      <div className="repo-actions">
        {showNotesLink && (
          <a className="btn btn-sm" href={notesUrl(ctx.doc, l)} target="_blank" rel="noreferrer">
            <NotebookPen size={13} /> Notes
          </a>
        )}
        {ctx.api && state === "new" && (
          <button
            type="button"
            className={l.tier === "skip" ? "btn btn-sm" : "btn btn-sm btn-primary"}
            disabled={ctx.busy}
            onClick={() => ctx.onSetup(r)}
          >
            <FolderPlus size={13} /> {l.tier === "skip" ? "Create anyway" : "Create folder & files"}
          </button>
        )}
        {ctx.api && state === "resume" && (
          <button type="button" className="btn btn-sm btn-primary" disabled={ctx.busy} onClick={() => ctx.onSetup(r)}>
            <RotateCcw size={13} /> Resume setup
          </button>
        )}
        {ctx.api && state === "working" && (
          <>
            <button type="button" className="btn btn-sm" disabled={ctx.busy} onClick={() => ctx.onOpen(r, open.target)}>
              <OpenIcon size={13} /> {open.label}
            </button>
            {sandbox && (
              <button type="button" className="btn btn-sm" onClick={() => ctx.onOpenUrl(sandbox)}>
                <ExternalLink size={13} /> Sandbox
              </button>
            )}
            <button type="button" className="btn btn-sm" disabled={ctx.busy} onClick={() => ctx.onOpen(r, "vscode")}>
              <Code2 size={13} /> VS Code
            </button>
            <button
              type="button"
              className="icon-btn"
              disabled={ctx.busy}
              onClick={() => ctx.onOpen(r, "folder")}
              title="Open folder"
              aria-label="Open folder"
            >
              <FolderOpen size={14} />
            </button>
            <button type="button" className="btn btn-sm btn-primary" disabled={ctx.busy} onClick={() => ctx.onDone(r)}>
              <Check size={13} /> Done
            </button>
          </>
        )}
        {ctx.api && state === "done" && (
          <>
            <button type="button" className="btn btn-sm" disabled={ctx.busy} onClick={() => ctx.onOpen(r, "notes")}>
              <NotebookPen size={13} /> Notes
            </button>
            <button
              type="button"
              className="icon-btn"
              disabled={ctx.busy}
              onClick={() => ctx.onOpen(r, "folder")}
              title="Open folder"
              aria-label="Open folder"
            >
              <FolderOpen size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
