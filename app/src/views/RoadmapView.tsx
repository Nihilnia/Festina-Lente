import { useState } from "react";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { PageHeader, PillGroup, ProgressBar } from "../components/Bits";
import { LessonRow, type RowContext } from "../components/LessonRow";
import type { LessonRef, Status, TierId, TrackId } from "../model/progress";
import { allLessons, fmtMin, matches, planState, rollup, sectionRollup, type LessonFilter } from "../model/selectors";

type GroupBy = "order" | "day";

interface Group {
  key: string;
  title: string;
  sub: string;
  pct: number;
  rows: LessonRef[];
  skipped: LessonRef[];
  defaultOpen: boolean;
}

export function RoadmapView({
  ctx,
  track,
  onClearTrack,
}: {
  ctx: RowContext;
  track: TrackId | null;
  onClearTrack: () => void;
}) {
  const { doc } = ctx;
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<LessonFilter["tier"]>("all");
  const [status, setStatus] = useState<LessonFilter["status"]>("all");
  const [groupBy, setGroupBy] = useState<GroupBy>("order");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [openSkips, setOpenSkips] = useState<Record<string, boolean>>({});

  const filter: LessonFilter = { query, tier, status, track };
  const filtering = query.trim() !== "" || tier !== "all" || status !== "all" || track != null;
  const foldSkips = tier === "all";
  const plan = planState(doc);

  const groups: Group[] = [];
  if (groupBy === "order") {
    for (const section of doc.sections) {
      const refs = section.lessons.map((lesson) => ({ lesson, section })).filter((r) => matches(r, filter));
      if (refs.length === 0) continue;
      const ru = sectionRollup(section);
      const rows = foldSkips ? refs.filter((r) => r.lesson.tier !== "skip") : refs;
      const skipped = foldSkips ? refs.filter((r) => r.lesson.tier === "skip") : [];
      const days = section.lessons.map((l) => l.day).filter((d): d is number => d != null);
      const dayRange = days.length ? `D${Math.min(...days)}${Math.max(...days) !== Math.min(...days) ? `–${Math.max(...days)}` : ""}` : "unscheduled";
      groups.push({
        key: section.id,
        title: `S${section.number} · ${section.shortTitle}`,
        sub: `${doc.tracks[section.track]?.label ?? section.track} · ${ru.done}/${ru.total} · ${fmtMin(ru.studyMin)} · ${dayRange}${ru.skipped ? ` · ${ru.skipped} skipped` : ""}`,
        pct: ru.pct,
        rows,
        skipped,
        defaultOpen:
          filtering ||
          section.lessons.some(
            (l) => l.status === "in_progress" || (plan.focusDay != null && l.day === plan.focusDay && l.status !== "done")
          ),
      });
    }
  } else {
    const byDay = new Map<number | null, LessonRef[]>();
    for (const r of allLessons(doc)) {
      if (!matches(r, filter)) continue;
      const d = r.lesson.day;
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d)!.push(r);
    }
    const keys = [...byDay.keys()].sort((a, b) => (a ?? 9999) - (b ?? 9999));
    for (const d of keys) {
      const refs = byDay.get(d)!;
      const ru = rollup(refs.map((r) => r.lesson));
      const unscheduled = d == null;
      groups.push({
        key: `day-${d ?? "none"}`,
        title: unscheduled ? "Unscheduled (skipped)" : `Day ${d}`,
        sub: unscheduled
          ? `${refs.length} lessons outside the plan`
          : `${ru.done}/${ru.total} · ${fmtMin(ru.studyMin)}${d === plan.focusDay ? " · current focus" : ""}`,
        pct: ru.pct,
        rows: unscheduled && foldSkips ? [] : refs,
        skipped: unscheduled && foldSkips ? refs : [],
        defaultOpen: filtering || d === plan.focusDay,
      });
    }
  }

  const shown = groups.reduce((a, g) => a + g.rows.length + g.skipped.length, 0);
  const allOpen = groups.every((g) => toggled[g.key] ?? g.defaultOpen);
  const setAll = (open: boolean) => setToggled(Object.fromEntries(groups.map((g) => [g.key, open])));

  return (
    <div className="view-scroll">
      <PageHeader
        eyebrow="FESTINA // ROADMAP"
        title="Roadmap"
        subtitle={`${shown} of ${allLessons(doc).length} lessons · ${doc.sections.length} sections in study order`}
        actions={
          <button type="button" className="btn btn-sm" onClick={() => setAll(!allOpen)}>
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        }
      />

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-wrap">
            <Search size={14} />
            <input
              className="input search-input"
              placeholder="Search lessons, sections, projects…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <PillGroup<"all" | TierId>
            label="Tier"
            value={tier}
            onChange={setTier}
            options={[
              { id: "all", label: "All" },
              { id: "must", label: "Must" },
              { id: "skim", label: "Skim 2×" },
              { id: "skip", label: "Skip" },
              { id: "supplement", label: "Supplements" },
            ]}
          />
          <PillGroup<"all" | Status>
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { id: "all", label: "All" },
              { id: "not_started", label: "Not started" },
              { id: "in_progress", label: "In progress" },
              { id: "done", label: "Done" },
            ]}
          />
          <PillGroup<GroupBy>
            label="Group by"
            value={groupBy}
            onChange={setGroupBy}
            options={[
              { id: "order", label: "Study order" },
              { id: "day", label: "Day" },
            ]}
          />
          {track && (
            <button type="button" className="query-pill" onClick={onClearTrack} title="Clear track filter">
              <span className="query-pill-dot" />
              <span className="query-pill-text">Track: {doc.tracks[track]?.label ?? track}</span>
              <X size={11} />
            </button>
          )}
        </div>
      </div>

      {groups.length === 0 && <div className="empty-state">No lessons match these filters.</div>}

      {groups.map((g) => {
        const open = toggled[g.key] ?? g.defaultOpen;
        const skipsOpen = openSkips[g.key] ?? false;
        return (
          <section key={g.key} className="fl-group">
            <button
              type="button"
              className="fl-group-head"
              aria-expanded={open}
              onClick={() => setToggled((t) => ({ ...t, [g.key]: !open }))}
            >
              {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <span className="fl-group-title">{g.title}</span>
              <span className="fl-group-sub">{g.sub}</span>
              <span className="fl-group-bar">
                <ProgressBar pct={g.pct} />
              </span>
            </button>
            {open && (
              <div className="fl-lesson-list">
                {g.rows.map((r, i) => (
                  <LessonRow key={r.lesson.id} r={r} idx={i} ctx={ctx} />
                ))}
                {g.skipped.length > 0 && (
                  <div className="fl-fold">
                    <button
                      type="button"
                      className="fl-fold-btn"
                      aria-expanded={skipsOpen}
                      onClick={() => setOpenSkips((s) => ({ ...s, [g.key]: !skipsOpen }))}
                    >
                      {skipsOpen ? "Hide skipped" : `Skipped (${g.skipped.length})`}
                    </button>
                  </div>
                )}
                {skipsOpen && g.skipped.map((r, i) => <LessonRow key={r.lesson.id} r={r} idx={i} ctx={ctx} />)}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
