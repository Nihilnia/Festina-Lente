//! The two user actions: Setup (prepare a lesson folder and commit it) and Done (commit the
//! user's work). Both are idempotent and report progress through an `Emitter`, so the same
//! code drives the Tauri UI and the mock-repo tests.

use crate::fsops::{self, has_ext, MoveOutcome};
use crate::git::{self, Git, Push};
use crate::progress::{self, Doc, Lesson, Section};
use crate::starter;
use serde::Serialize;
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};

mod status;

pub trait Emitter: Send + Sync {
    fn start(&self, title: &str, steps: &[(&str, &str)]);
    fn step(&self, id: &str, status: &str, detail: Option<String>);
    fn log(&self, stream: &str, text: &str);
}

#[derive(Debug, Clone)]
pub struct Ctx {
    pub repo: PathBuf,
    pub course: Option<PathBuf>,
    pub auto_push: bool,
    pub branch: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OpResult {
    pub ok: bool,
    pub error: Option<String>,
    pub push: &'static str,
    pub push_message: Option<String>,
    pub commits: Vec<String>,
}

impl OpResult {
    pub fn fail(e: impl Into<String>) -> Self {
        OpResult { ok: false, error: Some(e.into()), push: "none", push_message: None, commits: vec![] }
    }
}

enum StepOut {
    Done(String),
    Skipped(String),
}

struct Runner<'a> {
    em: &'a dyn Emitter,
    ids: Vec<&'static str>,
}

impl<'a> Runner<'a> {
    fn new(em: &'a dyn Emitter, title: &str, steps: &[(&'static str, &str)]) -> Self {
        em.start(title, steps);
        Runner { em, ids: steps.iter().map(|s| s.0).collect() }
    }

    fn log(&self, err: bool, line: &str) {
        self.em.log(if err { "err" } else { "out" }, line);
    }

    fn info(&self, line: &str) {
        self.em.log("info", line);
    }

    fn step(&self, id: &'static str, f: impl FnOnce(&Self) -> Result<StepOut, String>) -> Result<(), String> {
        self.em.step(id, "running", None);
        match f(self) {
            Ok(StepOut::Done(d)) => {
                self.em.step(id, "done", Some(d));
                Ok(())
            }
            Ok(StepOut::Skipped(d)) => {
                self.em.step(id, "skipped", Some(d));
                Ok(())
            }
            Err(e) => {
                self.em.step(id, "failed", Some(first_line(&e)));
                self.log(true, &e);
                self.skip_after(id);
                Err(e)
            }
        }
    }

    fn skip_after(&self, id: &str) {
        if let Some(i) = self.ids.iter().position(|x| *x == id) {
            for rest in &self.ids[i + 1..] {
                self.em.step(rest, "skipped", Some("not run".into()));
            }
        }
    }
}

fn first_line(s: &str) -> String {
    s.lines().next().unwrap_or(s).to_string()
}

// ---------- Commit messages & text files ----------

pub fn setup_message(s: &Section, l: &Lesson) -> String {
    let what = match (l.kind.as_str(), l.number) {
        ("exercise", _) => "Exercise -".to_string(),
        ("supplement", _) => "Supplement -".to_string(),
        (_, Some(n)) => format!("Lesson {n} -"),
        (_, None) => "-".to_string(),
    };
    format!("Festina Lente: Setup Section {} {} {}", s.number, what, one_line(&l.title))
}

fn one_line(s: &str) -> String {
    s.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn md_cell(s: &str) -> String {
    one_line(s).replace('|', "\\|")
}

fn folder_name(repo_dir: &str) -> &str {
    repo_dir.rsplit('/').next().unwrap_or(repo_dir)
}

pub fn section_readme(doc: &Doc, s: &Section) -> String {
    let count = |t: &str| s.lessons.iter().filter(|l| l.tier == t).count();
    let mut out = format!("# Section {} — {}\n\n", s.number, s.title);
    out.push_str(&format!(
        "Track: **{}** · {} lessons (Must {} · Skim {} · Skip {} · Supplement {})\n\n",
        doc.track_label(&s.track),
        s.lessons.len(),
        count("must"),
        count("skim"),
        count("skip"),
        count("supplement")
    ));
    out.push_str("Lesson folders are created by the Festina Lente app on Setup. Videos and Udemy HTML stay local (gitignored); code and notes are committed.\n\n");
    out.push_str("| # | Lesson | Tier | Folder |\n|---|---|---|---|\n");
    for l in &s.lessons {
        let num = l.number.map(|n| n.to_string()).unwrap_or_else(|| l.kind.clone());
        out.push_str(&format!(
            "| {} | {} | {} | `{}` |\n",
            num,
            md_cell(&l.title),
            doc.tier_short(&l.tier),
            folder_name(&l.repo_dir)
        ));
    }
    if let Some(url) = &doc.course.pages_url {
        out.push_str(&format!("\nRoadmap: {url}\n"));
    }
    out
}

pub fn notes_md(doc: &Doc, s: &Section, l: &Lesson) -> String {
    let mut o = format!("# {}\n\n", l.title);
    o.push_str(&format!("- **Section:** {} — {}\n", s.number, s.title));
    match l.number {
        Some(n) => o.push_str(&format!("- **Lesson:** {n} ({})\n", l.kind)),
        None => o.push_str(&format!("- **Kind:** {}\n", l.kind)),
    }
    o.push_str(&format!("- **Tier:** {}", doc.tier_short(&l.tier)));
    if !l.rationale.is_empty() {
        o.push_str(&format!(" — {}", l.rationale));
    }
    o.push('\n');
    o.push_str(&format!("- **Started:** {}\n", progress::today_local()));
    let lesson_prefix = format!("{}/", l.repo_dir);
    match (l.project.role.as_str(), l.project.dir.as_deref()) {
        ("introduces", Some(dir)) => {
            let rel = dir.strip_prefix(&lesson_prefix).unwrap_or(dir);
            o.push_str(&format!("- **Project:** starts `{}` in `{rel}/`\n", l.project.id.as_deref().unwrap_or("project")));
        }
        ("continues", Some(dir)) => {
            o.push_str(&format!(
                "- **Project:** continues `{}` in `{dir}/` (edits there are committed with this lesson)\n",
                l.project.id.as_deref().unwrap_or("project")
            ));
        }
        _ => {}
    }
    if let Some(task) = &l.task {
        o.push_str(&format!("\n## Task\n\n{task}\n"));
        if !l.replaces.is_empty() {
            o.push_str(&format!("\nReplaces Udemy: {}\n", l.replaces.join(" · ")));
        }
    }
    let local: Vec<_> = l.source.iter().filter(|x| x.dest.is_some()).collect();
    if !local.is_empty() {
        o.push_str("\n## Sources (local, not committed)\n\n");
        for x in local {
            let dest = x.dest.as_deref().unwrap_or(".");
            let name = progress::basename(&x.file);
            let shown = if x.kind == "code" {
                "code/ (extracted starter)".to_string()
            } else if dest == "." {
                name.to_string()
            } else {
                format!("{}{name}", dest)
            };
            o.push_str(&format!("- {} — `{shown}`\n", x.kind));
        }
    }
    if !l.links.is_empty() {
        o.push_str("\n## Links\n\n");
        for k in &l.links {
            match (&k.url, &k.file) {
                (Some(u), _) => o.push_str(&format!("- [{}]({u})\n", k.label)),
                (None, Some(f)) => o.push_str(&format!("- {} (course file: `{f}`)\n", k.label)),
                _ => o.push_str(&format!("- {}\n", k.label)),
            }
        }
    }
    o.push_str("\n## Key takeaways\n\n- \n\n## Questions\n\n- \n\n## Review notes\n\n- \n");
    o
}

// ---------- Setup ----------

pub const SETUP_STEPS: &[(&str, &str)] = &[
    ("section", "Section folder & README"),
    ("folder", "Lesson folder"),
    ("sources", "Move course files"),
    ("starter", "Starter project"),
    ("notes", "notes.md"),
    ("progress", "Update progress.json"),
    ("commit", "Commit"),
    ("push", "Push"),
];

pub fn run_setup(ctx: &Ctx, em: &dyn Emitter, lesson_id: &str) -> OpResult {
    let doc = match progress::load(&ctx.repo) {
        Ok(d) => d,
        Err(e) => return OpResult::fail(e),
    };
    let (si, li) = match doc.find(lesson_id) {
        Ok(x) => x,
        Err(e) => return OpResult::fail(e),
    };
    let (s, l) = (&doc.sections[si], &doc.sections[si].lessons[li]);
    let run = Runner::new(em, &format!("Setup: {}", l.title), SETUP_STEPS);
    let mut commits = Vec::new();
    if let Err(e) = setup_inner(ctx, &doc, s, l, &run, &mut commits) {
        return OpResult { ok: false, error: Some(e), push: if commits.is_empty() { "none" } else { "local" }, push_message: None, commits };
    }
    finish_with_push(ctx, &run, commits)
}

fn setup_inner(ctx: &Ctx, doc: &Doc, s: &Section, l: &Lesson, run: &Runner, commits: &mut Vec<String>) -> Result<(), String> {
    let git = Git::new(&ctx.repo);
    let section_dir = ctx.repo.join(&s.repo_dir);
    let lesson_dir = ctx.repo.join(&l.repo_dir);
    let course_section = ctx.course.as_ref().map(|c| c.join(&s.source_dir));

    run.step("section", |r| {
        fs::create_dir_all(&section_dir).map_err(|e| format!("Could not create {}: {e}", section_dir.display()))?;
        let readme_rel = format!("{}/README.md", s.repo_dir);
        let readme = ctx.repo.join(&readme_rel);
        let mut wrote = false;
        if !readme.exists() {
            fs::write(&readme, section_readme(doc, s)).map_err(|e| format!("Could not write README: {e}"))?;
            wrote = true;
        }
        let msg = format!("Festina Lente: Started Section {} - {}", s.number, one_line(&s.short_title));
        let sha = git.commit_paths(&[readme_rel.as_str()], &[readme_rel.as_str()], &msg, None)?;
        match sha {
            Some(sha) => {
                r.info(&format!("Committed {} {msg}", &sha[..7]));
                commits.push(msg);
                Ok(StepOut::Done("README committed".into()))
            }
            None if wrote => Ok(StepOut::Done("README written".into())),
            None => Ok(StepOut::Skipped("already set up".into())),
        }
    })?;

    run.step("folder", |_| {
        if lesson_dir.is_dir() {
            return Ok(StepOut::Skipped("exists".into()));
        }
        fs::create_dir_all(&lesson_dir).map_err(|e| format!("Could not create {}: {e}", lesson_dir.display()))?;
        Ok(StepOut::Done(l.repo_dir.clone()))
    })?;

    run.step("sources", |r| {
        let todo: Vec<_> = l.source.iter().filter(|x| x.dest.is_some() && x.kind != "code").collect();
        if todo.is_empty() {
            return Ok(StepOut::Skipped("no course files".into()));
        }
        let src_dir = course_section.as_ref().ok_or("The course folder is not configured (Settings)")?;
        let (mut moved, mut already, mut missing) = (0, 0, 0);
        for x in todo {
            let src = src_dir.join(&x.file);
            let dest_dir = match x.dest.as_deref() {
                Some(".") | Some("") | None => lesson_dir.clone(),
                Some(d) => lesson_dir.join(d.trim_end_matches('/')),
            };
            let dst = dest_dir.join(progress::basename(&x.file));
            let mut pairs = vec![(src.clone(), dst)];
            if x.kind == "video" {
                pairs.extend(subtitles_for(&src, &dest_dir));
            }
            for (from, to) in pairs {
                match fsops::move_file(&from, &to)? {
                    MoveOutcome::Moved | MoveOutcome::Copied => {
                        moved += 1;
                        r.log(false, &format!("Moved {}", file_label(&from)));
                    }
                    MoveOutcome::AlreadyDone => already += 1,
                    MoveOutcome::Missing => {
                        missing += 1;
                        r.log(true, &format!("Not found in course or lesson folder: {}", x.file));
                    }
                }
            }
        }
        let mut d = format!("{moved} moved");
        if already > 0 {
            d.push_str(&format!(", {already} already in place"));
        }
        if missing > 0 {
            d.push_str(&format!(", {missing} missing"));
        }
        Ok(StepOut::Done(d))
    })?;

    run.step("starter", |r| {
        let st = match (&l.project.starter, l.project.role.as_str()) {
            (Some(st), "introduces") => st,
            (_, "continues") => {
                return Ok(StepOut::Skipped(format!(
                    "continues {}",
                    l.project.dir.as_deref().map(|d| d.rsplitn(2, '/').nth(1).unwrap_or(d)).unwrap_or("earlier project")
                )))
            }
            _ => return Ok(StepOut::Skipped("no project".into())),
        };
        let dir = l.project.dir.as_deref().ok_or("project has no dir")?;
        let code_dir = ctx.repo.join(dir);
        let log = |err: bool, line: &str| r.log(err, line);
        match starter::prepare(st, course_section.as_deref(), &code_dir, &log)? {
            starter::Outcome::Done(d) => Ok(StepOut::Done(d)),
            starter::Outcome::Skipped(d) => Ok(StepOut::Skipped(d)),
        }
    })?;

    run.step("notes", |_| {
        let p = lesson_dir.join("notes.md");
        if p.exists() {
            return Ok(StepOut::Skipped("kept existing notes.md".into()));
        }
        fs::write(&p, notes_md(doc, s, l)).map_err(|e| format!("Could not write notes.md: {e}"))?;
        Ok(StepOut::Done("written".into()))
    })?;

    run.step("progress", |_| {
        let mut changes = Vec::new();
        progress::mutate(&ctx.repo, |v| {
            let now = progress::now_iso();
            if let Some(plan) = v.get_mut("plan").and_then(Value::as_object_mut) {
                if progress::is_null_or_missing(plan, "startDate") {
                    plan.insert("startDate".into(), Value::String(progress::today_local()));
                    changes.push("plan started");
                }
            }
            let sec = progress::section_by_id(v, &s.id)?;
            if progress::is_null_or_missing(sec, "createdAt") {
                sec.insert("createdAt".into(), Value::String(now.clone()));
                changes.push("section created");
            }
            let les = progress::lesson_by_id(v, &l.id)?;
            if les.get("status").and_then(Value::as_str) == Some("not_started") {
                les.insert("status".into(), Value::String("in_progress".into()));
                changes.push("in progress");
            }
            if progress::is_null_or_missing(les, "startedAt") {
                les.insert("startedAt".into(), Value::String(now));
                changes.push("startedAt");
            }
            Ok(!changes.is_empty())
        })?;
        Ok(if changes.is_empty() { StepOut::Skipped("unchanged".into()) } else { StepOut::Done(changes.join(", ")) })
    })?;

    run.step("commit", |r| {
        if status::refresh(&ctx.repo, &ctx.branch, None)? {
            r.info(&format!("Updated {}", status::FILE));
        }
        let paths = [l.repo_dir.as_str(), "progress.json", status::FILE];
        let msg = setup_message(s, l);
        match git.commit_paths(&paths, &paths, &msg, None)? {
            Some(sha) => {
                r.info(&format!("Committed {} {msg}", &sha[..7]));
                commits.push(msg);
                Ok(StepOut::Done(sha[..7].to_string()))
            }
            None => Ok(StepOut::Skipped("nothing to commit".into())),
        }
    })?;
    Ok(())
}

fn file_label(p: &Path) -> String {
    p.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default()
}

/// Subtitles that share the video's stem ("12 - Intro.srt", "12 - Intro.en.vtt").
fn subtitles_for(video: &Path, dest_dir: &Path) -> Vec<(PathBuf, PathBuf)> {
    let (Some(dir), Some(stem)) = (video.parent(), video.file_stem()) else { return vec![] };
    let stem = stem.to_string_lossy().to_string();
    let Ok(rd) = fs::read_dir(dir) else { return vec![] };
    rd.flatten()
        .map(|e| e.path())
        .filter(|p| has_ext(p, &["srt", "vtt"]))
        .filter(|p| {
            p.file_name()
                .map(|n| n.to_string_lossy().starts_with(&format!("{stem}.")))
                .unwrap_or(false)
        })
        .map(|p| {
            let to = dest_dir.join(p.file_name().unwrap());
            (p, to)
        })
        .collect()
}

// ---------- Done ----------

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DonePreview {
    pub section_dir: String,
    pub paths: Vec<PathStatus>,
    pub only_progress: bool,
    pub blocked: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PathStatus {
    pub status: String,
    pub path: String,
}

pub fn done_preview(repo: &Path, lesson_id: &str) -> Result<DonePreview, String> {
    let doc = progress::load(repo)?;
    let (si, _) = doc.find(lesson_id)?;
    let s = &doc.sections[si];
    let git = Git::new(repo);
    let scope = done_scope(repo, s);
    let scope: Vec<&str> = scope.iter().map(String::as_str).collect();
    let entries = git.status(&scope)?;
    let mut blocked = Vec::new();
    for (code, path) in &entries {
        if !code.contains('D') {
            blocked.extend(git::check_path(repo, path, &scope));
        }
    }
    Ok(DonePreview {
        section_dir: s.repo_dir.clone(),
        // STATUS.md is regenerated by the app, so it does not count as the user's work.
        only_progress: entries.iter().all(|(_, p)| p == "progress.json" || p == status::FILE),
        paths: entries.into_iter().map(|(status, path)| PathStatus { status, path }).collect(),
        blocked,
    })
}

/// What a Done commit may contain: the section folder, progress.json, the app's STATUS.md and,
/// once the user has created it, their LEARNING_LOG.md.
fn done_scope(repo: &Path, s: &Section) -> Vec<String> {
    let mut v = vec![s.repo_dir.clone(), "progress.json".into(), status::FILE.into()];
    if repo.join(status::LEARNING_LOG).is_file() {
        v.push(status::LEARNING_LOG.into());
    }
    v
}

pub const DONE_STEPS: &[(&str, &str)] = &[
    ("guard", "Pre-commit guard"),
    ("progress", "Mark lesson done"),
    ("commit", "Commit"),
    ("push", "Push"),
];

pub fn clean_title(title: &str) -> String {
    let t = one_line(title);
    t.strip_prefix("Nihil:").map(|x| x.trim().to_string()).unwrap_or(t)
}

pub fn run_done(ctx: &Ctx, em: &dyn Emitter, lesson_id: &str, title: &str, description: &str) -> OpResult {
    let title = clean_title(title);
    if title.is_empty() {
        return OpResult::fail("A commit title is required");
    }
    let doc = match progress::load(&ctx.repo) {
        Ok(d) => d,
        Err(e) => return OpResult::fail(e),
    };
    let (si, li) = match doc.find(lesson_id) {
        Ok(x) => x,
        Err(e) => return OpResult::fail(e),
    };
    let (s, l) = (&doc.sections[si], &doc.sections[si].lessons[li]);
    let run = Runner::new(em, &format!("Done: {}", l.title), DONE_STEPS);
    let mut commits = Vec::new();
    if let Err(e) = done_inner(ctx, s, l, &title, description, &run, &mut commits) {
        return OpResult::fail(e);
    }
    finish_with_push(ctx, &run, commits)
}

fn done_inner(
    ctx: &Ctx,
    s: &Section,
    l: &Lesson,
    title: &str,
    description: &str,
    run: &Runner,
    commits: &mut Vec<String>,
) -> Result<(), String> {
    let git = Git::new(&ctx.repo);
    run.step("guard", |_| {
        let p = done_preview(&ctx.repo, &l.id)?;
        if !p.blocked.is_empty() {
            return Err(format!("Blocked by the pre-commit guard:\n{}", p.blocked.join("\n")));
        }
        Ok(StepOut::Done(format!("{} changed paths", p.paths.len())))
    })?;

    let mut previous: Option<(Value, Value)> = None;
    run.step("progress", |_| {
        progress::mutate(&ctx.repo, |v| {
            let les = progress::lesson_by_id(v, &l.id)?;
            previous = Some((
                les.get("status").cloned().unwrap_or(Value::Null),
                les.get("completedAt").cloned().unwrap_or(Value::Null),
            ));
            let now = progress::now_iso();
            if progress::is_null_or_missing(les, "startedAt") {
                les.insert("startedAt".into(), Value::String(now.clone()));
            }
            les.insert("status".into(), Value::String("done".into()));
            les.insert("completedAt".into(), Value::String(now));
            Ok(true)
        })?;
        Ok(StepOut::Done("done".into()))
    })?;

    let committed = run.step("commit", |r| {
        if status::refresh(&ctx.repo, &ctx.branch, Some(status::Pending { title, body: description }))? {
            r.info(&format!("Updated {}", status::FILE));
        }
        let scope = done_scope(&ctx.repo, s);
        let paths: Vec<&str> = scope.iter().map(String::as_str).collect();
        let msg = format!("Nihil: {title}");
        match git.commit_paths(&paths, &paths, &msg, Some(description))? {
            Some(sha) => {
                r.info(&format!("Committed {} {msg}", &sha[..7]));
                commits.push(msg);
                Ok(StepOut::Done(sha[..7].to_string()))
            }
            None => Ok(StepOut::Skipped("nothing to commit".into())),
        }
    });
    if let Err(e) = committed {
        // Don't leave progress.json claiming "done" for work that was never committed.
        if let Some((status, completed)) = previous {
            let _ = progress::mutate(&ctx.repo, |v| {
                let les = progress::lesson_by_id(v, &l.id)?;
                les.insert("status".into(), status);
                les.insert("completedAt".into(), completed);
                Ok(true)
            });
            let _ = status::refresh(&ctx.repo, &ctx.branch, None);
            run.info("Restored the lesson's previous status in progress.json");
        }
        return Err(e);
    }
    Ok(())
}

// ---------- Push ----------

pub fn retry_push(ctx: &Ctx, em: &dyn Emitter) -> OpResult {
    let run = Runner::new(em, "Push pending commits", &[("push", "Push")]);
    finish_with_push(&Ctx { auto_push: true, ..ctx.clone() }, &run, vec![])
}

fn finish_with_push(ctx: &Ctx, run: &Runner, commits: Vec<String>) -> OpResult {
    let git = Git::new(&ctx.repo);
    let pending = git.pending(&ctx.branch);
    let mut result = OpResult { ok: true, error: None, push: "none", push_message: None, commits };
    if pending == 0 {
        let _ = run.step("push", |_| Ok(StepOut::Skipped("nothing to push".into())));
        if !result.commits.is_empty() {
            result.push = "pushed";
        }
        return result;
    }
    if !ctx.auto_push {
        let msg = format!("Auto-push is off: {pending} commit(s) wait for Push.");
        let _ = run.step("push", |_| Ok(StepOut::Skipped(msg.clone())));
        result.push = "local";
        result.push_message = Some(msg);
        return result;
    }
    run.em.step("push", "running", Some(format!("{pending} commit(s) → origin/{}", ctx.branch)));
    let log = |err: bool, line: &str| run.log(err, line);
    match git.push(&ctx.branch, &log) {
        Push::Pushed => {
            run.em.step("push", "done", Some(format!("origin/{}", ctx.branch)));
            result.push = "pushed";
        }
        Push::Local(m) => {
            run.em.step("push", "failed", Some(first_line(&m)));
            run.log(true, &m);
            result.push = "local";
            result.push_message = Some(m);
        }
        Push::Failed(m) => {
            run.em.step("push", "failed", Some(first_line(&m)));
            run.log(true, &m);
            result.ok = false;
            result.push = "local";
            result.error = Some(m);
        }
    }
    result
}

// ---------- State helpers ----------

#[derive(Debug, Clone, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct CourseCheck {
    pub ok: bool,
    pub sections_found: usize,
    pub sections_total: usize,
    pub videos_found: usize,
    pub videos_total: usize,
    pub videos_moved: usize,
}

pub fn check_course(doc: &Doc, repo: &Path, course: &Path, count_videos: bool) -> CourseCheck {
    let mut c = CourseCheck { sections_total: doc.sections.len(), ..Default::default() };
    if !course.is_dir() {
        return c;
    }
    for s in &doc.sections {
        let sdir = course.join(&s.source_dir);
        if sdir.is_dir() {
            c.sections_found += 1;
        }
        if !count_videos {
            continue;
        }
        for l in &s.lessons {
            for x in l.source.iter().filter(|x| x.kind == "video") {
                c.videos_total += 1;
                if repo.join(&l.repo_dir).join(progress::basename(&x.file)).is_file() {
                    c.videos_moved += 1;
                    c.videos_found += 1;
                } else if sdir.join(&x.file).is_file() {
                    c.videos_found += 1;
                }
            }
        }
    }
    c.ok = c.sections_found == c.sections_total && c.sections_total > 0;
    c
}

pub fn existing_dirs(doc: &Doc, repo: &Path) -> Vec<String> {
    let mut v = Vec::new();
    for s in &doc.sections {
        if !repo.join(&s.repo_dir).is_dir() {
            continue;
        }
        v.push(s.repo_dir.clone());
        for l in &s.lessons {
            if repo.join(&l.repo_dir).is_dir() {
                v.push(l.repo_dir.clone());
            }
        }
    }
    v
}

#[cfg(test)]
#[path = "workflow_tests.rs"]
mod tests;
