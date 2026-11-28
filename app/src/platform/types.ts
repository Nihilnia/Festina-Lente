import type { ProgressDoc } from "../model/progress";

export interface AppConfig {
  courseRoot: string | null;
  vscodePath: string | null;
  autoPush: boolean;
}

export interface AppState {
  version: string;
  repoRoot: string;
  configPath: string;
  configExists: boolean;
  config: AppConfig;
  courseRootOk: boolean;
  branch: string;
  /** Local commits not yet on origin/<branch>. */
  pendingPushes: number;
  identity: { name: string | null; email: string | null };
  /** Repo-relative section and lesson folders that exist on disk. */
  existingDirs: string[];
}

export interface CourseCheck {
  ok: boolean;
  sectionsFound: number;
  sectionsTotal: number;
  /** Videos still in the course folder plus videos already moved into lesson folders. */
  videosFound: number;
  videosTotal: number;
  videosMoved: number;
}

export type StepStatus = "pending" | "running" | "done" | "skipped" | "failed";

export interface OpStep {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string | null;
}

export interface OpLine {
  id: number;
  stream: "info" | "out" | "err";
  text: string;
}

export interface OpStartEvent {
  opId: number;
  title: string;
  steps: { id: string; label: string }[];
}
export interface OpStepEvent {
  opId: number;
  stepId: string;
  status: StepStatus;
  detail?: string | null;
}
export interface OpLogEvent {
  opId: number;
  stream: OpLine["stream"];
  text: string;
}

export interface OpResult {
  ok: boolean;
  error: string | null;
  /** "pushed" | "local" (push failed or auto-push off) | "none" (nothing committed). */
  push: "pushed" | "local" | "none";
  pushMessage: string | null;
  commits: string[];
}

export interface DonePreview {
  sectionDir: string;
  paths: { status: string; path: string }[];
  onlyProgress: boolean;
  blocked: string[];
}

export interface CommitEntry {
  sha: string;
  date: string;
  subject: string;
  body: string;
  pushed: boolean;
}

export interface IdentityReport {
  localName: string | null;
  localEmail: string | null;
  owner: string;
  helperConfigured: boolean;
  credentialUser: string | null;
  ghTokenOk: boolean;
  canPush: boolean | null;
  notes: string[];
}

export type OpenTarget = "video" | "lecture" | "task" | "folder" | "notes" | "vscode";

export interface DesktopApi {
  getState(): Promise<AppState>;
  saveConfig(config: AppConfig): Promise<AppState>;
  checkCourseRoot(path: string): Promise<CourseCheck>;
  pickFolder(defaultPath?: string | null): Promise<string | null>;
  pickFile(defaultPath?: string | null): Promise<string | null>;
  runSetup(lessonId: string): Promise<OpResult>;
  donePreview(lessonId: string): Promise<DonePreview>;
  runDone(lessonId: string, title: string, description: string): Promise<OpResult>;
  retryPush(): Promise<OpResult>;
  gitLog(limit: number): Promise<CommitEntry[]>;
  openLesson(lessonId: string, target: OpenTarget): Promise<void>;
  openUrl(url: string): Promise<void>;
  reveal(which: "repo" | "course"): Promise<void>;
  pushIdentity(): Promise<IdentityReport>;
  configurePushAuth(): Promise<IdentityReport>;
  onOp(handlers: {
    start: (e: OpStartEvent) => void;
    step: (e: OpStepEvent) => void;
    log: (e: OpLogEvent) => void;
  }): Promise<() => void>;
  window: {
    minimize(): Promise<void>;
    toggleMaximize(): Promise<void>;
    close(): Promise<void>;
    isMaximized(): Promise<boolean>;
    onResized(cb: () => void): Promise<() => void>;
  };
}

export interface Platform {
  kind: "desktop" | "web";
  loadProgress(): Promise<ProgressDoc>;
  /** null in the read-only web build: no actions are rendered at all. */
  desktop: DesktopApi | null;
}
