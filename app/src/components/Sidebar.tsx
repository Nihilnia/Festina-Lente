import type { ComponentType } from "react";
import { Activity, CalendarCheck, Layers, Map as MapIcon, Settings } from "lucide-react";

export type NavTab = "today" | "roadmap" | "tracks" | "activity" | "settings";

export const NAV: { id: NavTab; label: string; icon: ComponentType<{ size?: number }>; desktopOnly?: boolean }[] = [
  { id: "today", label: "Today", icon: CalendarCheck },
  { id: "roadmap", label: "Roadmap", icon: MapIcon },
  { id: "tracks", label: "Tracks", icon: Layers },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings, desktopOnly: true },
];

export interface StatusRow {
  label: string;
  value: string;
  code?: boolean;
}

interface SidebarProps {
  web: boolean;
  activeTab: NavTab;
  onSelectTab: (t: NavTab) => void;
  badges: Partial<Record<NavTab, { text: string; warn?: boolean }>>;
  busyTab?: NavTab | null;
  statusTitle: string;
  statusBadge: { text: string; ok: boolean };
  statusRows: StatusRow[];
}

/** Brain port: 252px numbered nav with a glowing active bar and a status card footer. */
export function Sidebar({
  web,
  activeTab,
  onSelectTab,
  badges,
  busyTab,
  statusTitle,
  statusBadge,
  statusRows,
}: SidebarProps) {
  const items = NAV.filter((n) => !(web && n.desktopOnly));
  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-section-label">FESTINA // NAV</div>
        <nav className="nav-list">
          {items.map((item, i) => {
            const Icon = item.icon;
            const badge = badges[item.id];
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeTab === item.id ? "active" : ""}`}
                onClick={() => onSelectTab(item.id)}
                aria-current={activeTab === item.id ? "page" : undefined}
              >
                <span className="nav-item-left">
                  <span className="nav-index">{String(i + 1).padStart(2, "0")}</span>
                  <Icon size={15} />
                  <span>{item.label}</span>
                  {busyTab === item.id && <span className="nav-busy" aria-label="Running" />}
                </span>
                {badge && <span className={`nav-badge ${badge.warn ? "warn" : ""}`}>{badge.text}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="fl-sidebar-spacer" />

      <div className="sidebar-footer">
        <div className="status-card">
          <div className="status-card-top">
            <span className="status-card-title">{statusTitle}</span>
            <span
              className={`status-badge ${statusBadge.ok ? "ok" : "drift"}`}
              style={{ fontSize: 9.5, padding: "1px 6px" }}
            >
              {statusBadge.text}
            </span>
          </div>
          {statusRows.map((r) => (
            <div key={r.label} className="status-kv">
              <span>{r.label}</span>
              {r.code ? <code className="selectable">{r.value}</code> : <span className="selectable">{r.value}</span>}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

/** Web build below 768px: the sidebar collapses into a top segmented nav. */
export function MobileNav({ activeTab, onSelectTab }: { activeTab: NavTab; onSelectTab: (t: NavTab) => void }) {
  return (
    <nav className="fl-mobile-nav pill-group" aria-label="Views">
      {NAV.filter((n) => !n.desktopOnly).map((item) => (
        <button
          key={item.id}
          type="button"
          className={`filter-pill ${activeTab === item.id ? "active" : ""}`}
          onClick={() => onSelectTab(item.id)}
          aria-current={activeTab === item.id ? "page" : undefined}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
