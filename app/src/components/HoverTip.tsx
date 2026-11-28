import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface TipPos {
  x: number;
  y: number;
  below: boolean;
}

/** Portal-rendered tooltip (Brain port) so explanations never clip inside `overflow: hidden` cards. */
export function HoverTip({ text, children }: { text: string; children: ReactNode }) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<TipPos | null>(null);

  const show = () => {
    const el = anchorRef.current;
    if (!el || !text.trim()) return;
    const rect = el.getBoundingClientRect();
    const below = rect.top < 76;
    const x = Math.min(Math.max(rect.left + rect.width / 2, 150), window.innerWidth - 150);
    const y = below ? rect.bottom + 8 : rect.top - 8;
    setPos({ x, y, below });
  };

  return (
    <>
      <span
        ref={anchorRef}
        className="hover-tip-anchor"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
        onFocus={show}
        onBlur={() => setPos(null)}
      >
        {children}
      </span>
      {pos &&
        createPortal(
          <div
            role="tooltip"
            className={`hover-tip-popup ${pos.below ? "below" : "above"}`}
            style={{ left: pos.x, top: pos.y }}
          >
            {text}
          </div>,
          document.body
        )}
    </>
  );
}
