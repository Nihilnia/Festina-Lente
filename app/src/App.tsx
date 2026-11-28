import { useEffect, useRef, useState } from "react";
import { platform } from "@platform";
import { CyberspaceBg } from "./components/CyberspaceBg";
import { DoneDialog } from "./components/DoneDialog";
import type { RowContext } from "./components/LessonRow";
import { OpStepper, type OpView } from "./components/OpStepper";
import { MobileNav, NAV, Sidebar, type NavTab, type StatusRow } from "./components/Sidebar";
import { TitleBar } from "./components/TitleBar";
import { ToastHost, type ToastItem } from "./components/ToastHost";
import mark from "./assets/festina-mark.svg";
import type { LessonRef, ProgressDoc, TrackId } from "./model/progress";
import { fmtDateTime, inProgress, repoUrl } from "./model/selectors";
import type { AppState, CommitEntry, OpResult, OpenTarget } from "./platform/types";
import { ActivityView } from "./views/ActivityView";
import { RoadmapView } from "./views/RoadmapView";
import { SettingsView } from "./views/SettingsView";
import { TodayView } from "./views/TodayView";
import { TracksView } from "./views/TracksView";

const api = platform.desktop;
const web = platform.kind === "web";
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function App() {
  const [doc, setDoc] = useState<ProgressDoc | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState | null>(null);
  const [tab, setTab] = useState<NavTab>("today");
  const [track, setTrack] = useState<TrackId | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [ops, setOps] = useState<OpView[]>([]);
  const [shownOp, setShownOp] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [doneFor, setDoneFor] = useState<LessonRef | null>(null);
  const [commits, setCommits] = useState<CommitEntry[] | null>(null);
  const [commitsError, setCommitsError] = useState<string | null>(null);
  const toastId = useRef(0);
  const lineId = useRef(0);
  const currentOp = useRef<number | null>(null);
  const busyRef = useRef(false);

  const toast = (t: Omit<ToastItem, "id">) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    if (t.tone !== "error") setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4200);
  };
  const toastError = (title: string, e: unknown) => toast({ tone: "error", title, detail: errText(e) });

  const reload = async () => {
    try {
      const [d, s] = await Promise.all([platform.loadProgress(), api ? api.getState() : Promise.resolve(null)]);
      setDoc(d);
      setAppState(s);
      setLoadError(null);
    } catch (e) {
      setLoadError(errText(e));
    }
  };

  const loadCommits = async () => {
    if (!api) return;
    try {
      setCommits(await api.gitLog(80));
      setCommitsError(null);
    } catch (e) {
      setCommitsError(errText(e));
    }
  };

  useEffect(() => {
    if (web) document.documentElement.classList.add("is-web");
    reload();
    loadCommits();
    // progress.json may change outside the app (manual edits, git pull): re-read on focus.
    const onFocus = () => {
      if (!busyRef.current) reload();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!api) return;
    let off: (() => void) | undefined;
    let alive = true;
    const patch = (opId: number, f: (o: OpView) => OpView) =>
      setOps((prev) => prev.map((o) => (o.opId === opId ? f(o) : o)));
    api
      .onOp({
        start: (e) => {
          currentOp.current = e.opId;
          setOps((prev) => [
            {
              opId: e.opId,
              title: e.title,
              steps: e.steps.map((s) => ({ ...s, status: "pending" as const })),
              lines: [],
              running: true,
              result: null,
              startedAt: new Date().toISOString(),
            },
            ...prev.slice(0, 29),
          ]);
          setShownOp(e.opId);
        },
        step: (e) =>
          patch(e.opId, (o) => ({
            ...o,
            steps: o.steps.map((s) => (s.id === e.stepId ? { ...s, status: e.status, detail: e.detail } : s)),
          })),
        log: (e) =>
          patch(e.opId, (o) => ({
            ...o,
            lines: [...o.lines.slice(-1500), { id: ++lineId.current, stream: e.stream, text: e.text }],
          })),
      })
      .then((u) => (alive ? (off = u) : u()));
    return () => {
      alive = false;
      off?.();
    };
  }, []);

  const finishOp = (result: OpResult) => {
    const id = currentOp.current;
    if (id == null) return;
    setOps((prev) => prev.map((o) => (o.opId === id ? { ...o, running: false, result } : o)));
  };

  const runOp = async (label: string, fn: () => Promise<OpResult>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    currentOp.current = null;
    let result: OpResult;
    try {
      result = await fn();
    } catch (e) {
      result = { ok: false, error: errText(e), push: "none", pushMessage: null, commits: [] };
    }
    finishOp(result);
    busyRef.current = false;
    setBusy(false);
    const opId = currentOp.current;
    if (result.ok) {
      if (result.push === "local") {
        toast({
          tone: "warning",
          title: `${label}: committed locally`,
          detail: result.pushMessage ?? "Push pending. Retry from the titlebar.",
        });
      } else {
        toast({ tone: "success", title: label, detail: result.commits.join("\n") || undefined });
      }
      setShownOp(null);
    } else {
      toast({
        tone: "error",
        title: `${label} failed`,
        detail: result.error ?? undefined,
        action: opId != null ? { label: "Details", run: () => setShownOp(opId) } : undefined,
      });
    }
    await reload();
    loadCommits();
  };

  const ctx: RowContext | null = doc
    ? {
        doc,
        api,
        existing: new Set(appState?.existingDirs ?? []),
        busy,
        onSetup: (r) => {
          if (!appState?.courseRootOk) {
            toast({
              tone: "warning",
              title: "Course folder not set",
              detail: "Choose the course folder in Settings first.",
              action: { label: "Open settings", run: () => setTab("settings") },
            });
            return;
          }
          runOp(`Setup ${r.lesson.title}`, () => api!.runSetup(r.lesson.id));
        },
        onDone: (r) => setDoneFor(r),
        onOpen: (r, target: OpenTarget) =>
          api?.openLesson(r.lesson.id, target).catch((e) => toastError("Could not open", e)),
        onOpenUrl: (url) => api?.openUrl(url).catch((e) => toastError("Could not open link", e)),
      }
    : null;

  const retryPush = () => api && runOp("Push", () => api.retryPush());
  const viewLabel = NAV.find((n) => n.id === tab)?.label ?? "";
  const pending = appState?.pendingPushes ?? 0;
  const active = doc ? inProgress(doc).length : 0;
  const shown = ops.find((o) => o.opId === shownOp) ?? null;

  const statusRows: StatusRow[] = web
    ? [
        { label: "Updated", value: doc ? fmtDateTime(doc.updatedAt) : "…" },
        { label: "Repo", value: doc?.course.repo ?? "…", code: true },
        { label: "Mode", value: "read-only" },
      ]
    : [
        { label: "Branch", value: appState?.branch ?? "…", code: true },
        { label: "Pending pushes", value: String(pending) },
        { label: "Author", value: appState?.identity.name ?? "not set" },
        { label: "Course", value: appState?.courseRootOk ? "found" : "not set" },
      ];

  const content = () => {
    if (loadError)
      return (
        <div className="view-scroll">
          <div className="alert-strip warn selectable app-error-banner">Could not load progress.json: {loadError}</div>
        </div>
      );
    if (!doc || !ctx || (api && !appState)) return <div className="fl-boot">Loading roadmap…</div>;
    switch (tab) {
      case "today":
        return <TodayView ctx={ctx} />;
      case "roadmap":
        return <RoadmapView ctx={ctx} track={track} onClearTrack={() => setTrack(null)} />;
      case "tracks":
        return (
          <TracksView
            doc={doc}
            onPick={(t) => {
              setTrack(t);
              setTab("roadmap");
            }}
          />
        );
      case "activity":
        return (
          <ActivityView
            doc={doc}
            desktop={!!api}
            commits={commits}
            commitsError={commitsError}
            ops={ops}
            pendingPushes={pending}
            busy={busy}
            onRefresh={() => {
              reload();
              loadCommits();
            }}
            onRetryPush={retryPush}
            onShowOp={(o) => setShownOp(o.opId)}
          />
        );
      case "settings":
        return api && appState ? (
          <SettingsView
            api={api}
            state={appState}
            onSaved={setAppState}
            onError={toastError}
            onToast={(title, detail) => toast({ tone: "success", title, detail })}
          />
        ) : null;
    }
  };

  return (
    <>
      <CyberspaceBg />
      <div className="app-shell">
        {api ? (
          <TitleBar
            api={api}
            version={appState?.version ?? ""}
            viewLabel={viewLabel}
            pendingPushes={pending}
            busy={busy}
            onReload={() => {
              reload();
              loadCommits();
            }}
            onRetryPush={retryPush}
          />
        ) : (
          <header className="fl-web-header">
            <img src={mark} alt="" aria-hidden="true" className="titlebar-icon" />
            <span className="titlebar-title">
              FESTINA <span className="titlebar-slash">//</span> LENTE
            </span>
            {doc && (
              <span className="fl-web-header-meta">
                Last updated {fmtDateTime(doc.updatedAt)} ·{" "}
                <a href={repoUrl(doc)} target="_blank" rel="noreferrer">
                  view repo
                </a>
              </span>
            )}
          </header>
        )}
        {web && <MobileNav activeTab={tab} onSelectTab={setTab} />}
        <div className="workspace-body">
          <Sidebar
            web={web}
            activeTab={tab}
            onSelectTab={setTab}
            badges={{
              ...(active ? { roadmap: { text: String(active) } } : {}),
              ...(pending ? { activity: { text: String(pending), warn: true } } : {}),
              ...(api && appState && !appState.courseRootOk ? { settings: { text: "!", warn: true } } : {}),
            }}
            busyTab={busy ? "activity" : null}
            statusTitle={web ? "ROADMAP" : "REPO"}
            statusBadge={
              web
                ? { text: "live", ok: true }
                : appState?.courseRootOk
                  ? { text: "ready", ok: true }
                  : { text: "setup", ok: false }
            }
            statusRows={statusRows}
          />
          <main className="main-pane">
            {api && appState && !appState.courseRootOk && tab !== "settings" && (
              <div className="alert-strip warn app-error-banner" style={{ margin: "12px 24px 0" }}>
                No course folder configured. Lessons can be browsed, but setup needs the course folder.{" "}
                <button type="button" className="btn btn-sm" onClick={() => setTab("settings")}>
                  Open settings
                </button>
              </div>
            )}
            {content()}
          </main>
        </div>
      </div>
      <ToastHost toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
      {shown && <OpStepper op={shown} onClose={() => setShownOp(null)} />}
      {api && doneFor && (
        <DoneDialog
          api={api}
          r={doneFor}
          onCancel={() => setDoneFor(null)}
          onConfirm={(title, description) => {
            const r = doneFor;
            setDoneFor(null);
            runOp(`Done: ${title}`, () => api.runDone(r.lesson.id, title, description));
          }}
        />
      )}
    </>
  );
}
