// Every aggregate is derived here and never stored in progress.json (shared by desktop and web).
import type { Lesson, LessonRef, ProgressDoc, Section, Status, TierId, TrackId } from "./progress";

export const TRACK_ORDER: TrackId[] = [
  "core",
  "router",
  "data",
  "typescript",
  "redux",
  "next",
  "extras",
  "testing",
  "legacy",
];

/** Skipped lessons are not scheduled and never count towards progress. */
export const counts = (l: Lesson) => l.tier !== "skip";

export function allLessons(doc: ProgressDoc): LessonRef[] {
  return doc.sections.flatMap((section) => section.lessons.map((lesson) => ({ lesson, section })));
}

export interface Rollup {
  total: number;
  done: number;
  inProgress: number;
  skipped: number;
  studyMin: number;
  doneMin: number;
  pct: number;
}

export function rollup(lessons: Lesson[]): Rollup {
  let total = 0,
    done = 0,
    inProgress = 0,
    skipped = 0,
    studyMin = 0,
    doneMin = 0;
  for (const l of lessons) {
    if (!counts(l)) {
      skipped++;
      continue;
    }
    total++;
    studyMin += l.studyMin;
    if (l.status === "done") {
      done++;
      doneMin += l.studyMin;
    } else if (l.status === "in_progress") inProgress++;
  }
  // Weighted by study minutes; fall back to counts when a group has no minutes at all.
  const pct = studyMin > 0 ? (doneMin / studyMin) * 100 : total > 0 ? (done / total) * 100 : 0;
  return { total, done, inProgress, skipped, studyMin, doneMin, pct };
}

export const overall = (doc: ProgressDoc) => rollup(allLessons(doc).map((r) => r.lesson));
export const sectionRollup = (s: Section) => rollup(s.lessons);

export function trackRollups(doc: ProgressDoc) {
  return TRACK_ORDER.filter((t) => doc.sections.some((s) => s.track === t)).map((track) => {
    const sections = doc.sections.filter((s) => s.track === track);
    return {
      track,
      label: doc.tracks[track]?.label ?? track,
      description: doc.tracks[track]?.description ?? "",
      sections,
      ...rollup(sections.flatMap((s) => s.lessons)),
    };
  });
}

const DAY_MS = 86_400_000;

function localDateOnly(d: Date) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

export interface PlanState {
  /** Calendar day since plan.startDate (1-based, clamped to totalDays), null before the first setup. */
  calendarDay: number | null;
  /** Earliest scheduled day that still has unfinished work: what "Up next" shows. */
  focusDay: number | null;
  /** focusDay - calendarDay: positive = ahead of plan, negative = behind. */
  delta: number | null;
  totalDays: number;
}

export function planState(doc: ProgressDoc, now = new Date()): PlanState {
  const totalDays = doc.plan.totalDays;
  let calendarDay: number | null = null;
  if (doc.plan.startDate) {
    const [y, m, d] = doc.plan.startDate.split("-").map(Number);
    const start = Date.UTC(y, m - 1, d);
    calendarDay = Math.min(totalDays, Math.max(1, Math.floor((localDateOnly(now) - start) / DAY_MS) + 1));
  }
  let focusDay: number | null = null;
  for (const { lesson } of allLessons(doc)) {
    if (!counts(lesson) || lesson.status === "done" || lesson.day == null) continue;
    if (focusDay == null || lesson.day < focusDay) focusDay = lesson.day;
  }
  const delta = calendarDay != null && focusDay != null ? focusDay - calendarDay : null;
  return { calendarDay, focusDay, delta, totalDays };
}

export function upNext(doc: ProgressDoc, day: number | null): LessonRef[] {
  if (day == null) return [];
  return allLessons(doc).filter(
    ({ lesson }) => counts(lesson) && lesson.day === day && lesson.status !== "done"
  );
}

/** Rollup of every lesson scheduled on one plan day (done ones included). */
export function dayRollup(doc: ProgressDoc, day: number | null): Rollup {
  if (day == null) return rollup([]);
  return rollup(allLessons(doc).filter(({ lesson }) => lesson.day === day).map((r) => r.lesson));
}

/** What was actually studied on today's local date (lessons completed + wall-clock minutes). */
export function studiedToday(doc: ProgressDoc, now = new Date()) {
  const today = studyByDay(doc).find((d) => d.date === localYmd(now));
  return { lessons: today?.lessons.length ?? 0, minutes: today?.minutes ?? 0 };
}

export const inProgress = (doc: ProgressDoc) =>
  allLessons(doc).filter(({ lesson }) => lesson.status === "in_progress");

/** Lessons completed since Monday 00:00 local time. */
export function doneThisWeek(doc: ProgressDoc, now = new Date()) {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return allLessons(doc).filter(
    ({ lesson }) => lesson.completedAt && new Date(lesson.completedAt) >= monday
  );
}

export function recentActivity(doc: ProgressDoc, limit = 40) {
  const events: { at: string; kind: "done" | "started"; ref: LessonRef }[] = [];
  for (const ref of allLessons(doc)) {
    if (ref.lesson.completedAt) events.push({ at: ref.lesson.completedAt, kind: "done", ref });
    if (ref.lesson.startedAt) events.push({ at: ref.lesson.startedAt, kind: "started", ref });
  }
  return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

/** A single Setup → Done span longer than this is an overnight gap, not study: it is capped. */
export const MAX_SESSION_MIN = 240;

export interface StudyDay {
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Wall-clock minutes between Setup and Done, overlaps merged. */
  minutes: number;
  /** Lessons completed that day. */
  lessons: LessonRef[];
  /** Sum of the roadmap's studyMin for those lessons (the plan's estimate). */
  plannedMin: number;
}

const localYmd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Study time per local day: each done lesson spans startedAt (Setup) → completedAt (Done),
 * attributed to the day of completedAt. Overlapping spans are merged so lessons set up in
 * parallel are not counted twice. Newest day first. Mirrored in Rust by workflow/status.rs.
 */
export function studyByDay(doc: ProgressDoc): StudyDay[] {
  const byDay = new Map<string, { spans: [number, number][]; lessons: LessonRef[] }>();
  for (const ref of allLessons(doc)) {
    const { startedAt, completedAt, status } = ref.lesson;
    if (status !== "done" || !completedAt) continue;
    const end = Date.parse(completedAt);
    if (Number.isNaN(end)) continue;
    const begin = startedAt ? Date.parse(startedAt) : NaN;
    const start = Number.isNaN(begin) || begin > end ? end : Math.max(begin, end - MAX_SESSION_MIN * 60_000);
    const key = localYmd(new Date(end));
    const day = byDay.get(key) ?? { spans: [], lessons: [] };
    day.spans.push([start, end]);
    day.lessons.push(ref);
    byDay.set(key, day);
  }
  const out: StudyDay[] = [];
  for (const [date, { spans, lessons }] of byDay) {
    spans.sort((a, b) => a[0] - b[0]);
    let ms = 0;
    let [cs, ce] = spans[0];
    for (const [s, e] of spans.slice(1)) {
      if (s <= ce) ce = Math.max(ce, e);
      else {
        ms += ce - cs;
        [cs, ce] = [s, e];
      }
    }
    ms += ce - cs;
    lessons.sort((a, b) => (b.lesson.completedAt ?? "").localeCompare(a.lesson.completedAt ?? ""));
    out.push({ date, minutes: ms / 60_000, lessons, plannedMin: lessons.reduce((n, r) => n + r.lesson.studyMin, 0) });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export function studyTotals(days: StudyDay[]) {
  const minutes = days.reduce((n, d) => n + d.minutes, 0);
  return { minutes, days: days.length, avg: days.length ? minutes / days.length : 0 };
}

export const fmtDay = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
};

export interface LessonFilter {
  query: string;
  tier: "all" | TierId;
  status: "all" | Status;
  track: TrackId | null;
}

export function matches(ref: LessonRef, f: LessonFilter): boolean {
  const { lesson, section } = ref;
  if (f.track && section.track !== f.track) return false;
  if (f.tier !== "all" && lesson.tier !== f.tier) return false;
  if (f.status !== "all" && lesson.status !== f.status) return false;
  const q = f.query.trim().toLowerCase();
  if (!q) return true;
  return (
    lesson.title.toLowerCase().includes(q) ||
    lesson.rationale.toLowerCase().includes(q) ||
    section.shortTitle.toLowerCase().includes(q) ||
    String(lesson.number ?? "").includes(q) ||
    (lesson.project.id ?? "").includes(q)
  );
}

export const fmtMin = (min: number) => {
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
};

export const fmtDuration = (sec: number | null) => {
  if (sec == null) return null;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m}m${s >= 30 ? "+" : ""}` : `${s}s`;
};

export const fmtDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "";

export const fmtDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export function lessonLabel(l: Lesson) {
  if (l.kind === "exercise") return "EX";
  if (l.kind === "supplement") return "SUP";
  return String(l.number ?? "").padStart(3, "0");
}

/** GitHub URL of a lesson's notes.md (web build: done / in-progress lessons link here). */
export function notesUrl(doc: ProgressDoc, l: Lesson) {
  const path = `${l.repoDir}/notes.md`.split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${doc.course.repo}/blob/${doc.course.branch}/${path}`;
}

export const repoUrl = (doc: ProgressDoc) => `https://github.com/${doc.course.repo}`;
