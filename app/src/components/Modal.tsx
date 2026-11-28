import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  eyebrow: string;
  title: ReactNode;
  icon?: ReactNode;
  onClose: () => void;
  /** While false, Esc and backdrop clicks are ignored (an operation is running). */
  dismissable?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/** Brain's modal pattern: blur backdrop, Esc or backdrop click closes, 180 ms reveal. */
export function Modal({ eyebrow, title, icon, onClose, dismissable = true, wide, children }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissable) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismissable, onClose]);

  return (
    <div
      className="release-modal-backdrop"
      role="presentation"
      onClick={() => dismissable && onClose()}
    >
      <div
        className={`release-modal ${wide ? "fl-modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fl-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="release-modal-head">
          <div>
            <div className="page-eyebrow">{eyebrow}</div>
            <h2 id="fl-modal-title" className="release-modal-title">
              {icon}
              <span>{title}</span>
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={!dismissable}
            aria-label="Close"
            title={dismissable ? "Close" : "Running…"}
          >
            <X size={15} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
