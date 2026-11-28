import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

export interface ToastItem {
  id: number;
  tone: "success" | "warning" | "error" | "info";
  title: string;
  detail?: string;
  action?: { label: string; run: () => void };
}

const ICONS = { success: CheckCircle2, warning: AlertTriangle, error: XCircle, info: Info };

/** Brain port: bottom-right toasts, click to dismiss; errors stay until dismissed. */
export function ToastHost({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div className="toast-host" aria-live="polite">
      {toasts.map((t) => {
        const Icon = ICONS[t.tone];
        return (
          <button
            key={t.id}
            type="button"
            className={`toast-card ${t.tone}`}
            onClick={() => onDismiss(t.id)}
            title="Dismiss"
          >
            <Icon size={16} />
            <div>
              <div className="toast-title">{t.title}</div>
              {t.detail && <div className="toast-detail selectable">{t.detail}</div>}
              {t.action && (
                <span
                  role="button"
                  tabIndex={0}
                  className="toast-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    t.action!.run();
                    onDismiss(t.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      t.action!.run();
                      onDismiss(t.id);
                    }
                  }}
                >
                  {t.action.label}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
