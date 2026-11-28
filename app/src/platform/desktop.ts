import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { open } from "@tauri-apps/plugin-dialog";
import type { ProgressDoc } from "../model/progress";
import type {
  AppConfig,
  AppState,
  CommitEntry,
  CourseCheck,
  DesktopApi,
  DonePreview,
  IdentityReport,
  OpLogEvent,
  OpResult,
  OpStartEvent,
  OpStepEvent,
  OpenTarget,
  Platform,
} from "./types";

const desktop: DesktopApi = {
  getState: () => invoke<AppState>("get_state"),
  saveConfig: (config: AppConfig) => invoke<AppState>("save_config", { config }),
  checkCourseRoot: (path: string) => invoke<CourseCheck>("check_course_root", { path }),
  pickFolder: async (defaultPath) => {
    const r = await open({ directory: true, multiple: false, defaultPath: defaultPath ?? undefined });
    return typeof r === "string" ? r : null;
  },
  pickFile: async (defaultPath) => {
    const r = await open({
      directory: false,
      multiple: false,
      defaultPath: defaultPath ?? undefined,
      filters: [{ name: "Executable", extensions: ["exe"] }],
    });
    return typeof r === "string" ? r : null;
  },
  runSetup: (lessonId) => invoke<OpResult>("run_setup", { lessonId }),
  donePreview: (lessonId) => invoke<DonePreview>("done_preview", { lessonId }),
  runDone: (lessonId, title, description) => invoke<OpResult>("run_done", { lessonId, title, description }),
  retryPush: () => invoke<OpResult>("retry_push"),
  gitLog: (limit) => invoke<CommitEntry[]>("git_log", { limit }),
  openLesson: (lessonId, target: OpenTarget) => invoke<void>("open_lesson", { lessonId, target }),
  openUrl: (url) => invoke<void>("open_url", { url }),
  reveal: (which) => invoke<void>("reveal", { which }),
  pushIdentity: () => invoke<IdentityReport>("push_identity"),
  configurePushAuth: () => invoke<IdentityReport>("configure_push_auth"),
  onOp: async ({ start, step, log }) => {
    const offs = await Promise.all([
      listen<OpStartEvent>("op-start", (e) => start(e.payload)),
      listen<OpStepEvent>("op-step", (e) => step(e.payload)),
      listen<OpLogEvent>("op-log", (e) => log(e.payload)),
    ]);
    return () => offs.forEach((off) => off());
  },
  window: {
    minimize: () => getCurrentWindow().minimize(),
    toggleMaximize: () => getCurrentWindow().toggleMaximize(),
    close: () => getCurrentWindow().close(),
    isMaximized: () => getCurrentWindow().isMaximized(),
    onResized: (cb) => getCurrentWindow().onResized(cb),
  },
};

export const platform: Platform = {
  kind: "desktop",
  loadProgress: () => invoke<ProgressDoc>("load_progress"),
  desktop,
};
