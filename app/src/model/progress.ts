// TypeScript mirror of progress.schema.json (schemaVersion 1).
// The desktop app never re-serializes this shape: Rust mutates the raw JSON in place.

export type TierId = "must" | "skim" | "skip" | "supplement";
export type TrackId =
  | "core"
  | "router"
  | "data"
  | "typescript"
  | "redux"
  | "next"
  | "extras"
  | "testing"
  | "legacy";
export type Status = "not_started" | "in_progress" | "done";
export type LessonKind = "video" | "article" | "exercise" | "supplement";

export interface TierInfo {
  label: string;
  short: string;
  speed?: number | null;
  description: string;
}

export interface Link {
  label: string;
  url?: string;
  file?: string;
}

export interface SourceItem {
  file: string;
  kind: "video" | "html" | "code" | "slides" | "pdf" | "video-archive" | "duplicate";
  dest: "." | "code/" | "_local/" | null;
}

export interface Starter {
  type: "local-zip" | "remote-zip" | "external" | "scaffold";
  file?: string;
  url?: string;
  rawUrl?: string;
  template?: "vite-react" | "vite-react-ts" | "next" | "react-router";
}

export interface Project {
  role: "introduces" | "continues" | "none";
  id?: string;
  dir?: string;
  starter?: Starter;
  alternativeStarter?: Starter;
}

export interface Lesson {
  id: string;
  number: number | null;
  kind: LessonKind;
  title: string;
  tier: TierId;
  speed: 1 | 2 | null;
  rationale: string;
  task?: string;
  replaces?: string[];
  starterFrom?: string | null;
  durationSec: number | null;
  buildMin?: number;
  studyMin: number;
  day: number | null;
  source: SourceItem[];
  links: Link[];
  repoDir: string;
  project: Project;
  status: Status;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Section {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  track: TrackId;
  sourceDir: string;
  repoDir: string;
  createdAt: string | null;
  links: Link[];
  lessons: Lesson[];
}

export interface ProgressDoc {
  schemaVersion: 1;
  course: { title: string; repo: string; branch: string; pagesUrl?: string };
  plan: { hoursPerDay: number; totalDays: number; startDate?: string | null; order: number[] };
  tiers: Record<TierId, TierInfo>;
  tracks: Partial<Record<TrackId, { label: string; description?: string }>>;
  updatedAt: string;
  sections: Section[];
}

export interface LessonRef {
  lesson: Lesson;
  section: Section;
}
