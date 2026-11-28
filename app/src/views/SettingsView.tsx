import { useState } from "react";
import { FolderOpen, FolderSearch, KeyRound, Save, ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/Bits";
import type { AppConfig, AppState, CourseCheck, DesktopApi, IdentityReport } from "../platform/types";

interface SettingsProps {
  api: DesktopApi;
  state: AppState;
  onSaved: (s: AppState) => void;
  onError: (title: string, e: unknown) => void;
  onToast: (title: string, detail?: string) => void;
}

export function SettingsView({ api, state, onSaved, onError, onToast }: SettingsProps) {
  const [draft, setDraft] = useState<AppConfig>(state.config);
  const [check, setCheck] = useState<CourseCheck | null>(null);
  const [checking, setChecking] = useState(false);
  const [identity, setIdentity] = useState<IdentityReport | null>(null);
  const [idBusy, setIdBusy] = useState(false);
  const [armed, setArmed] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(state.config);

  const runCheck = async (path: string | null) => {
    if (!path) return;
    setChecking(true);
    try {
      setCheck(await api.checkCourseRoot(path));
    } catch (e) {
      onError("Course folder check failed", e);
    } finally {
      setChecking(false);
    }
  };

  const save = async () => {
    try {
      const s = await api.saveConfig(draft);
      onSaved(s);
      onToast("Settings saved", s.configPath);
    } catch (e) {
      onError("Could not save settings", e);
    }
  };

  const runIdentity = async (configure: boolean) => {
    setIdBusy(true);
    try {
      setIdentity(configure ? await api.configurePushAuth() : await api.pushIdentity());
      if (configure) onToast("Push auth configured", "Repo-local credential helper written to .git/config");
    } catch (e) {
      onError("Push identity check failed", e);
    } finally {
      setIdBusy(false);
      setArmed(false);
    }
  };

  return (
    <div className="view-scroll">
      <PageHeader
        eyebrow="FESTINA // SETTINGS"
        title="Settings"
        subtitle={
          <>
            Stored locally in <code className="selectable">{state.configPath}</code> (gitignored).
          </>
        }
        actions={
          <button type="button" className="btn btn-sm btn-primary" disabled={!dirty} onClick={save}>
            <Save size={13} /> Save
          </button>
        }
      />

      <div className="settings-stack" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="settings-card">
          <h3 className="settings-card-title">Course folder</h3>
          <p className="settings-card-desc">
            The local Udemy download. Videos and resources are moved from here into lesson folders on setup.
          </p>
          <div className="path-row">
            <input
              className="input selectable"
              value={draft.courseRoot ?? ""}
              placeholder="C:\Courses\React - The Complete Guide…"
              onChange={(e) => setDraft({ ...draft, courseRoot: e.target.value || null })}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={async () => {
                const p = await api.pickFolder(draft.courseRoot);
                if (p) {
                  setDraft({ ...draft, courseRoot: p });
                  runCheck(p);
                }
              }}
            >
              <FolderSearch size={13} /> Browse
            </button>
            <button type="button" className="btn btn-sm" disabled={!draft.courseRoot || checking} onClick={() => runCheck(draft.courseRoot)}>
              Check
            </button>
          </div>
          {check && (
            <div className={`alert-strip ${check.ok ? "info" : "warn"} selectable`}>
              {check.sectionsFound} of {check.sectionsTotal} section folders found · {check.videosFound} of {check.videosTotal} videos
              accounted for ({check.videosMoved} already moved into lesson folders)
            </div>
          )}
          {!check && (
            <span className="fl-hint">{state.courseRootOk ? "Current folder looks valid." : "No valid course folder configured yet."}</span>
          )}
        </div>

        <div className="settings-card">
          <h3 className="settings-card-title">VS Code</h3>
          <p className="settings-card-desc">
            Leave empty to auto-detect Code.exe (user install, then PATH). Code.exe is launched directly, never through code.cmd.
          </p>
          <div className="path-row">
            <input
              className="input selectable"
              value={draft.vscodePath ?? ""}
              placeholder="Auto-detect"
              onChange={(e) => setDraft({ ...draft, vscodePath: e.target.value || null })}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={async () => {
                const p = await api.pickFile(draft.vscodePath);
                if (p) setDraft({ ...draft, vscodePath: p });
              }}
            >
              <FolderSearch size={13} /> Browse
            </button>
          </div>
        </div>

        <div className="settings-card">
          <h3 className="settings-card-title">Git</h3>
          <label className="release-checkbox">
            <input
              type="checkbox"
              checked={draft.autoPush}
              onChange={(e) => setDraft({ ...draft, autoPush: e.target.checked })}
            />
            Push to origin/{state.branch} after every commit
          </label>
          <div className="status-kv">
            <span>Commit author (repo-local)</span>
            <span className="selectable">
              {state.identity.name ?? "not set"} {state.identity.email ? `<${state.identity.email}>` : ""}
            </span>
          </div>
          <div className="fl-inline-actions">
            <button type="button" className="btn btn-sm" disabled={idBusy} onClick={() => runIdentity(false)}>
              <ShieldCheck size={13} /> Check push identity
            </button>
            {identity && !identity.helperConfigured && (
              <button
                type="button"
                className={armed ? "btn btn-sm btn-danger" : "btn btn-sm"}
                disabled={idBusy}
                onClick={() => (armed ? runIdentity(true) : setArmed(true))}
                onBlur={() => setArmed(false)}
              >
                <KeyRound size={13} /> {armed ? "Click again to write .git/config" : "Configure push auth"}
              </button>
            )}
          </div>
          {identity && (
            <div className="fl-paths selectable" style={{ maxHeight: "none" }}>
              <div>Repo owner: {identity.owner}</div>
              <div>
                Local author: {identity.localName ?? "—"} {identity.localEmail ? `<${identity.localEmail}>` : ""}
              </div>
              <div>Repo-local credential helper: {identity.helperConfigured ? "configured" : "missing"}</div>
              <div>git credential resolves: {identity.credentialUser ?? "—"}</div>
              <div>gh token for {identity.owner}: {identity.ghTokenOk ? "ok" : "unavailable"}</div>
              <div>Push permission: {identity.canPush == null ? "unknown" : identity.canPush ? "yes" : "no"}</div>
              {identity.notes.map((n) => (
                <div key={n}>· {n}</div>
              ))}
            </div>
          )}
        </div>

        <div className="settings-card">
          <h3 className="settings-card-title">Folders</h3>
          <div className="fl-inline-actions">
            <button type="button" className="btn btn-sm" onClick={() => api.reveal("repo").catch((e) => onError("Reveal failed", e))}>
              <FolderOpen size={13} /> Reveal repo
            </button>
            <button
              type="button"
              className="btn btn-sm"
              disabled={!state.courseRootOk}
              onClick={() => api.reveal("course").catch((e) => onError("Reveal failed", e))}
            >
              <FolderOpen size={13} /> Reveal course folder
            </button>
          </div>
          <div className="status-kv">
            <span>Repo</span>
            <code className="selectable">{state.repoRoot}</code>
          </div>
        </div>
      </div>
    </div>
  );
}
