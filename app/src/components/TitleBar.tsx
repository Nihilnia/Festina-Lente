import { useEffect, useState } from "react";
import { Minus, RefreshCw, Square, X } from "lucide-react";
import mark from "../assets/festina-mark.svg";
import type { DesktopApi } from "../platform/types";

interface TitleBarProps {
  api: DesktopApi;
  version: string;
  viewLabel: string;
  pendingPushes: number;
  busy: boolean;
  onReload: () => void;
  onRetryPush: () => void;
}

/** Brain port: 42px frameless titlebar with drag region and custom window controls. */
export function TitleBar({ api, version, viewLabel, pendingPushes, busy, onReload, onRetryPush }: TitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    let off: (() => void) | undefined;
    let alive = true;
    api.window.isMaximized().then((m) => alive && setIsMaximized(m)).catch(() => {});
    api.window
      .onResized(() => {
        api.window.isMaximized().then((m) => alive && setIsMaximized(m)).catch(() => {});
      })
      .then((u) => (alive ? (off = u) : u()))
      .catch(() => {});
    return () => {
      alive = false;
      off?.();
    };
  }, [api]);

  return (
    <header className="titlebar">
      <div className="titlebar-left" data-tauri-drag-region>
        <div className="titlebar-avatar-wrap" data-tauri-drag-region>
          <img src={mark} alt="" aria-hidden="true" className="titlebar-icon" />
        </div>
        <div className="titlebar-brand" data-tauri-drag-region>
          <span className="titlebar-title" data-tauri-drag-region>
            FESTINA <span className="titlebar-slash">//</span> LENTE
          </span>
          <span className="titlebar-version" data-tauri-drag-region>
            {version ? `v${version}` : ""}
          </span>
          <span className="fl-titlebar-view" data-tauri-drag-region>
            {viewLabel}
          </span>
        </div>
        <div className="telemetry-bars" aria-hidden="true" data-tauri-drag-region>
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="titlebar-drag" data-tauri-drag-region />

      <div className="titlebar-actions">
        {pendingPushes > 0 && (
          <button
            type="button"
            className="query-pill"
            onClick={onRetryPush}
            disabled={busy}
            title="Commits are saved locally. Click to push them to GitHub now."
          >
            <span className="query-pill-dot" />
            <span className="query-pill-text">
              {pendingPushes} pending push{pendingPushes === 1 ? "" : "es"} · Retry
            </span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-sm"
          onClick={onReload}
          title="Re-read progress.json and the lesson folders"
          aria-label="Reload"
        >
          <RefreshCw size={13} />
        </button>

        <div className="win-controls">
          <button
            type="button"
            className="win-btn"
            aria-label="Minimize"
            onClick={() => api.window.minimize().catch(() => {})}
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            className="win-btn"
            aria-label={isMaximized ? "Restore" : "Maximize"}
            onClick={async () => {
              await api.window.toggleMaximize().catch(() => {});
              setIsMaximized(await api.window.isMaximized().catch(() => false));
            }}
          >
            <Square size={12} />
          </button>
          <button
            type="button"
            className="win-btn close"
            aria-label="Close"
            onClick={() => api.window.close().catch(() => {})}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}
