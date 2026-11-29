#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod config;
mod fsops;
mod git;
mod open;
mod proc;
mod progress;
mod starter;
mod workflow;

use git::Git;
use serde::Serialize;
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter as _, State};
use workflow::{Ctx, Emitter, OpResult};

struct AppCtx {
    repo: PathBuf,
    /// One long operation (Setup / Done / Push) at a time.
    op_lock: Arc<Mutex<()>>,
}

static OP_ID: AtomicU64 = AtomicU64::new(0);

struct TauriEmitter {
    app: AppHandle,
    op: AtomicU64,
}

impl Emitter for TauriEmitter {
    fn start(&self, title: &str, steps: &[(&str, &str)]) {
        let id = OP_ID.fetch_add(1, Ordering::SeqCst) + 1;
        self.op.store(id, Ordering::SeqCst);
        let steps: Vec<Value> = steps.iter().map(|(id, label)| json!({ "id": id, "label": label })).collect();
        let _ = self.app.emit("op-start", json!({ "opId": id, "title": title, "steps": steps }));
    }
    fn step(&self, id: &str, status: &str, detail: Option<String>) {
        let _ = self.app.emit(
            "op-step",
            json!({ "opId": self.op.load(Ordering::SeqCst), "stepId": id, "status": status, "detail": detail }),
        );
    }
    fn log(&self, stream: &str, text: &str) {
        let _ = self
            .app
            .emit("op-log", json!({ "opId": self.op.load(Ordering::SeqCst), "stream": stream, "text": text }));
    }
}

fn is_repo_root(p: &Path) -> bool {
    p.join(".git").exists() && p.join("progress.json").is_file()
}

/// Per-user file remembering the repo picked by hand (installed builds live outside the repo).
fn remembered_repo_file() -> Option<PathBuf> {
    std::env::var_os("APPDATA").map(|d| PathBuf::from(d).join("com.nihilnia.festinalente").join("repo-path.txt"))
}

/// Walk up from the exe, then the cwd (dev), then the remembered pick, then the repo this
/// binary was built from. Installed copies sit in %LOCALAPPDATA%, outside the repo.
fn find_repo_root() -> Option<PathBuf> {
    let remembered = remembered_repo_file()
        .and_then(|f| std::fs::read_to_string(f).ok())
        .map(|s| PathBuf::from(s.trim()));
    let built_from = Some(PathBuf::from(env!("CARGO_MANIFEST_DIR")));
    let starts = [std::env::current_exe().ok(), std::env::current_dir().ok(), remembered, built_from];
    for start in starts.into_iter().flatten() {
        for dir in start.ancestors() {
            if is_repo_root(dir) {
                return Some(dir.to_path_buf());
            }
        }
    }
    None
}

/// No repo found: ask for the folder (and remember it) instead of exiting silently.
fn pick_repo_root() -> Option<PathBuf> {
    loop {
        let dir = rfd::FileDialog::new()
            .set_title("Select the Festina-Lente repository folder")
            .pick_folder()?;
        if is_repo_root(&dir) {
            if let Some(f) = remembered_repo_file() {
                if let Some(parent) = f.parent() {
                    let _ = std::fs::create_dir_all(parent);
                }
                let _ = std::fs::write(f, dir.display().to_string());
            }
            return Some(dir);
        }
        rfd::MessageDialog::new()
            .set_level(rfd::MessageLevel::Error)
            .set_title("Festina Lente")
            .set_description("That folder is not the Festina-Lente repository (it needs .git and progress.json).")
            .set_buttons(rfd::MessageButtons::Ok)
            .show();
    }
}

fn ctx(repo: &Path) -> Ctx {
    let (cfg, _) = config::load(repo);
    let branch = Git::new(repo).branch().unwrap_or_else(|_| "main".into());
    Ctx { repo: repo.to_path_buf(), course: cfg.course_path(), auto_push: cfg.auto_push, branch }
}

async fn blocking<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(|e| e.to_string())
}

/// Run a long operation under the op lock, streaming progress events.
async fn operation(
    app: AppHandle,
    state: &AppCtx,
    f: impl FnOnce(&Ctx, &dyn Emitter) -> OpResult + Send + 'static,
) -> Result<OpResult, String> {
    let repo = state.repo.clone();
    let lock = state.op_lock.clone();
    blocking(move || {
        let Ok(_guard) = lock.try_lock() else {
            return OpResult::fail("Another operation is still running");
        };
        let em = TauriEmitter { app, op: AtomicU64::new(0) };
        f(&ctx(&repo), &em)
    })
    .await
}

// ---------- State & config ----------

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Identity {
    name: Option<String>,
    email: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct AppState {
    version: &'static str,
    repo_root: String,
    config_path: String,
    config_exists: bool,
    config: config::Config,
    course_root_ok: bool,
    branch: String,
    pending_pushes: u32,
    identity: Identity,
    existing_dirs: Vec<String>,
}

fn build_state(repo: &Path) -> Result<AppState, String> {
    let (cfg, exists) = config::load(repo);
    let doc = progress::load(repo)?;
    let git = Git::new(repo);
    let branch = git.branch().unwrap_or_else(|_| "main".into());
    let course_root_ok = cfg
        .course_path()
        .map(|c| workflow::check_course(&doc, repo, &c, false).ok)
        .unwrap_or(false);
    Ok(AppState {
        version: env!("CARGO_PKG_VERSION"),
        repo_root: repo.display().to_string(),
        config_path: config::path(repo).display().to_string(),
        config_exists: exists,
        course_root_ok,
        pending_pushes: git.pending(&branch),
        identity: Identity { name: git.config_local("user.name"), email: git.config_local("user.email") },
        existing_dirs: workflow::existing_dirs(&doc, repo),
        branch,
        config: cfg,
    })
}

#[tauri::command]
async fn get_state(state: State<'_, AppCtx>) -> Result<AppState, String> {
    let repo = state.repo.clone();
    blocking(move || build_state(&repo)).await?
}

#[tauri::command]
async fn load_progress(state: State<'_, AppCtx>) -> Result<Value, String> {
    let repo = state.repo.clone();
    blocking(move || progress::load_value(&repo)).await?
}

#[tauri::command]
async fn save_config(state: State<'_, AppCtx>, config: config::Config) -> Result<AppState, String> {
    let repo = state.repo.clone();
    blocking(move || {
        config::save(&repo, config)?;
        build_state(&repo)
    })
    .await?
}

#[tauri::command]
async fn check_course_root(state: State<'_, AppCtx>, path: String) -> Result<workflow::CourseCheck, String> {
    let repo = state.repo.clone();
    blocking(move || {
        let doc = progress::load(&repo)?;
        let p = PathBuf::from(path.trim().trim_matches('"'));
        Ok(workflow::check_course(&doc, &repo, &p, true))
    })
    .await?
}

// ---------- Operations ----------

#[tauri::command]
async fn run_setup(app: AppHandle, state: State<'_, AppCtx>, lesson_id: String) -> Result<OpResult, String> {
    operation(app, &state, move |c, em| workflow::run_setup(c, em, &lesson_id)).await
}

#[tauri::command]
async fn done_preview(state: State<'_, AppCtx>, lesson_id: String) -> Result<workflow::DonePreview, String> {
    let repo = state.repo.clone();
    blocking(move || workflow::done_preview(&repo, &lesson_id)).await?
}

#[tauri::command]
async fn run_done(
    app: AppHandle,
    state: State<'_, AppCtx>,
    lesson_id: String,
    title: String,
    description: String,
) -> Result<OpResult, String> {
    operation(app, &state, move |c, em| workflow::run_done(c, em, &lesson_id, &title, &description)).await
}

#[tauri::command]
async fn retry_push(app: AppHandle, state: State<'_, AppCtx>) -> Result<OpResult, String> {
    operation(app, &state, |c, em| workflow::retry_push(c, em)).await
}

#[tauri::command]
async fn git_log(state: State<'_, AppCtx>, limit: Option<usize>) -> Result<Vec<git::CommitEntry>, String> {
    let repo = state.repo.clone();
    blocking(move || {
        let git = Git::new(&repo);
        let branch = git.branch().unwrap_or_else(|_| "main".into());
        git.log(&branch, limit.unwrap_or(50).clamp(1, 500))
    })
    .await?
}

#[tauri::command]
async fn push_identity(state: State<'_, AppCtx>) -> Result<git::IdentityReport, String> {
    let repo = state.repo.clone();
    blocking(move || {
        let doc = progress::load(&repo)?;
        Ok(git::identity(&Git::new(&repo), &doc.course.repo))
    })
    .await?
}

#[tauri::command]
async fn configure_push_auth(state: State<'_, AppCtx>) -> Result<git::IdentityReport, String> {
    let repo = state.repo.clone();
    blocking(move || {
        let doc = progress::load(&repo)?;
        git::configure_push_auth(&Git::new(&repo), &doc.course.repo)
    })
    .await?
}

// ---------- Opening things ----------

fn lesson_target(repo: &Path, lesson_id: &str, target: &str) -> Result<(), String> {
    let doc = progress::load(repo)?;
    let (si, li) = doc.find(lesson_id)?;
    let (s, l) = (&doc.sections[si], &doc.sections[si].lessons[li]);
    let lesson_dir = repo.join(&l.repo_dir);
    let (cfg, _) = config::load(repo);
    let course_file = |file: &str| cfg.course_path().map(|c| c.join(&s.source_dir).join(file));
    let local_or_course = |kind: &str| -> Result<PathBuf, String> {
        let src = l
            .source
            .iter()
            .find(|x| x.kind == kind)
            .ok_or_else(|| format!("This lesson has no {kind} file"))?;
        let sub = match src.dest.as_deref() {
            Some(".") | Some("") | None => lesson_dir.clone(),
            Some(d) => lesson_dir.join(d.trim_end_matches('/')),
        };
        let local = sub.join(progress::basename(&src.file));
        if local.is_file() {
            return Ok(local);
        }
        course_file(&src.file)
            .filter(|p| p.is_file())
            .ok_or_else(|| format!("{} is neither in the lesson folder nor the course folder", src.file))
    };
    match target {
        "video" => open::with_explorer(&local_or_course("video")?),
        "lecture" => open::with_explorer(&local_or_course("html")?),
        "task" | "notes" => {
            let notes = lesson_dir.join("notes.md");
            if notes.is_file() {
                open::with_explorer(&notes)
            } else {
                Err("notes.md does not exist yet: run Setup first".into())
            }
        }
        "folder" => open::with_explorer(&lesson_dir),
        "vscode" => {
            let project = l.project.dir.as_deref().map(|d| repo.join(d)).filter(|p| p.is_dir());
            open::vscode(cfg.vscode_path.as_deref(), &project.unwrap_or(lesson_dir))
        }
        other => Err(format!("Unknown open target {other:?}")),
    }
}

#[tauri::command]
async fn open_lesson(state: State<'_, AppCtx>, lesson_id: String, target: String) -> Result<(), String> {
    let repo = state.repo.clone();
    blocking(move || lesson_target(&repo, &lesson_id, &target)).await?
}

#[tauri::command]
async fn open_url(url: String) -> Result<(), String> {
    open::url(&url)
}

#[tauri::command]
async fn reveal(state: State<'_, AppCtx>, which: String) -> Result<(), String> {
    let repo = state.repo.clone();
    match which.as_str() {
        "repo" => open::with_explorer(&repo),
        "course" => {
            let (cfg, _) = config::load(&repo);
            let c = cfg.course_path().ok_or("The course folder is not configured")?;
            open::with_explorer(&c)
        }
        other => Err(format!("Unknown folder {other:?}")),
    }
}

fn main() {
    let Some(repo) = find_repo_root().or_else(pick_repo_root) else {
        eprintln!("Festina Lente must run from inside the Festina-Lente repository (a folder with .git and progress.json).");
        std::process::exit(1);
    };
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(AppCtx { repo, op_lock: Arc::new(Mutex::new(())) })
        .invoke_handler(tauri::generate_handler![
            get_state,
            load_progress,
            save_config,
            check_course_root,
            run_setup,
            done_preview,
            run_done,
            retry_push,
            git_log,
            push_identity,
            configure_push_auth,
            open_lesson,
            open_url,
            reveal
        ])
        .run(tauri::generate_context!())
        .expect("error while running Festina Lente");
}
