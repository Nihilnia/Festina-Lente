//! End-to-end tests of Setup / Done / Push against throwaway mocks only:
//! a fake course folder, a fresh git repo and a local bare "origin", all under %TEMP%.
//! Nothing here touches the real course folder or the real Festina-Lente remote.

use super::*;
use crate::fsops::tests::{make_zip, temp_dir};
use serde_json::json;
use std::process::Command;
use std::sync::Mutex;

#[derive(Default)]
struct Rec(Mutex<Vec<String>>);

impl Emitter for Rec {
    fn start(&self, title: &str, _steps: &[(&str, &str)]) {
        self.0.lock().unwrap().push(format!("start {title}"));
    }
    fn step(&self, id: &str, status: &str, detail: Option<String>) {
        self.0.lock().unwrap().push(format!("{id} {status} {}", detail.unwrap_or_default()));
    }
    fn log(&self, stream: &str, text: &str) {
        self.0.lock().unwrap().push(format!("[{stream}] {text}"));
    }
}

impl Rec {
    fn has(&self, prefix: &str) -> bool {
        self.0.lock().unwrap().iter().any(|l| l.starts_with(prefix))
    }
    fn dump(&self) -> String {
        self.0.lock().unwrap().join("\n")
    }
}

fn git(dir: &Path, args: &[&str]) -> String {
    let o = Command::new("git").arg("-C").arg(dir).args(["-c", "core.quotepath=false"]).args(args).output().unwrap();
    assert!(
        o.status.success(),
        "git {args:?} failed: {}{}",
        String::from_utf8_lossy(&o.stdout),
        String::from_utf8_lossy(&o.stderr)
    );
    String::from_utf8_lossy(&o.stdout).into_owned()
}

fn fwd(p: &Path) -> String {
    p.display().to_string().replace('\\', "/")
}

const SECTION: &str = "Section 01 — Getting Started";
const SRC: &str = "1 - Getting Started";

fn mock_progress() -> Value {
    let lesson = |id: &str, n: Option<u32>, kind: &str, title: &str, dir: &str, source: Value, project: Value| {
        json!({
            "id": id, "number": n, "kind": kind, "title": title, "tier": "must", "speed": 1,
            "rationale": "test", "durationSec": 60, "studyMin": 5, "day": 1,
            "source": source, "links": [{ "label": "react.dev", "url": "https://react.dev" }],
            "repoDir": format!("{SECTION}/{dir}"), "project": project,
            "status": "not_started", "startedAt": null, "completedAt": null
        })
    };
    let code_dir = format!("{SECTION}/003-starter/code");
    json!({
        "schemaVersion": 1,
        "course": { "title": "Mock course", "repo": "Nihilnia/Festina-Lente", "branch": "main", "pagesUrl": "https://example.invalid/" },
        "plan": { "hoursPerDay": 5, "totalDays": 1, "startDate": null, "order": [] },
        "tiers": { "must": { "label": "Must", "short": "MUST", "speed": 1, "description": "" } },
        "tracks": { "core": { "label": "Core" } },
        "updatedAt": "2026-01-01T00:00:00.000Z",
        "sections": [{
            "id": "s01", "number": 1, "title": "Getting Started", "shortTitle": "Getting Started",
            "track": "core", "sourceDir": SRC, "repoDir": SECTION, "createdAt": null, "links": [],
            "lessons": [
                lesson("s01-l001", Some(1), "video", "Welcome | Intro", "001-welcome",
                    json!([{ "file": "1 - Welcome.mp4", "kind": "video", "dest": "." }]), json!({ "role": "none" })),
                lesson("s01-l002", Some(2), "article", "Read me", "002-read-me",
                    json!([{ "file": "Resources and Links/2 - Read me.html", "kind": "html", "dest": "_local/" }]),
                    json!({ "role": "none" })),
                lesson("s01-l003", Some(3), "video", "Starting project", "003-starter",
                    json!([
                        { "file": "3 - Starting project.mp4", "kind": "video", "dest": "." },
                        { "file": "Resources and Links/3 - 01-starting-project.zip", "kind": "code", "dest": "code/" },
                        { "file": "Resources and Links/3 - old-videos.zip", "kind": "video-archive", "dest": null }
                    ]),
                    json!({ "role": "introduces", "id": "s01-p01", "dir": code_dir,
                            "starter": { "type": "local-zip", "file": "Resources and Links/3 - 01-starting-project.zip" } })),
                lesson("s01-l004", Some(4), "video", "Continue project", "004-continue",
                    json!([{ "file": "4 - Continue project.mp4", "kind": "video", "dest": "." }]),
                    json!({ "role": "continues", "id": "s01-p01", "dir": code_dir })),
            ]
        }]
    })
}

struct Mock {
    root: PathBuf,
    repo: PathBuf,
    remote: PathBuf,
    course: PathBuf,
}

impl Mock {
    fn new(tag: &str) -> Mock {
        let root = temp_dir(tag);
        let (repo, remote, course) = (root.join("repo"), root.join("remote.git"), root.join("course"));
        fs::create_dir_all(&repo).unwrap();
        git(&root, &["init", "-q", "--bare", "-b", "main", &fwd(&remote)]);
        git(&repo, &["init", "-q", "-b", "main"]);
        for (k, v) in [
            ("user.name", "Mock Tester"),
            ("user.email", "mock@example.invalid"),
            ("commit.gpgsign", "false"),
            ("core.autocrlf", "false"),
        ] {
            git(&repo, &["config", "--local", k, v]);
        }
        fs::write(repo.join(".gitignore"), include_str!("../../../.gitignore")).unwrap();
        let text = progress::serialize(&mock_progress(), false).unwrap();
        fs::write(repo.join("progress.json"), text).unwrap();
        git(&repo, &["add", "--", ".gitignore", "progress.json"]);
        git(&repo, &["commit", "-q", "-m", "init"]);
        git(&repo, &["remote", "add", "origin", &fwd(&remote)]);
        git(&repo, &["push", "-q", "-u", "origin", "main"]);

        let sec = course.join(SRC);
        let res = sec.join("Resources and Links");
        fs::create_dir_all(&res).unwrap();
        fs::write(sec.join("1 - Welcome.mp4"), b"fake mp4 one").unwrap();
        fs::write(sec.join("1 - Welcome.srt"), b"1\n00:00 --> 00:01\nhi\n").unwrap();
        fs::write(sec.join("3 - Starting project.mp4"), b"fake mp4 three").unwrap();
        fs::write(sec.join("4 - Continue project.mp4"), b"fake mp4 four").unwrap();
        fs::write(res.join("2 - Read me.html"), b"<h1>Read me</h1>").unwrap();
        fs::write(res.join("3 - old-videos.zip"), b"never touched").unwrap();
        make_zip(
            &res.join("3 - 01-starting-project.zip"),
            &[
                ("01-starting-project/", b""),
                ("01-starting-project/package.json", b"{\"name\":\"starter\"}"),
                ("01-starting-project/src/App.jsx", b"export default function App() {}\n"),
                ("__MACOSX/01-starting-project/._package.json", b"junk"),
            ],
        );
        Mock { root, repo, remote, course }
    }

    fn ctx(&self) -> Ctx {
        Ctx { repo: self.repo.clone(), course: Some(self.course.clone()), auto_push: true, branch: "main".into() }
    }

    fn remote_subjects(&self) -> Vec<String> {
        git(&self.root, &["--git-dir", &fwd(&self.remote), "log", "--format=%s", "main"])
            .lines()
            .map(str::to_string)
            .collect()
    }

    fn remote_files(&self) -> String {
        git(&self.root, &["--git-dir", &fwd(&self.remote), "ls-tree", "-r", "--name-only", "main"])
    }

    fn status_of(&self, id: &str) -> String {
        let mut v = progress::load_value(&self.repo).unwrap();
        progress::lesson_by_id(&mut v, id).unwrap()["status"].as_str().unwrap().to_string()
    }
}

impl Drop for Mock {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.root);
    }
}

#[test]
fn setup_then_done_lands_on_the_mock_remote() {
    let m = Mock::new("flow");
    let rec = Rec::default();
    let r = run_setup(&m.ctx(), &rec, "s01-l001");
    assert!(r.ok, "{:?}\n{}", r.error, rec.dump());
    assert_eq!(r.push, "pushed");
    assert_eq!(
        r.commits,
        vec![
            "Festina Lente: Started Section 1 - Getting Started".to_string(),
            "Festina Lente: Setup Section 1 Lesson 1 - Welcome | Intro".to_string(),
        ]
    );
    let lesson = m.repo.join(SECTION).join("001-welcome");
    assert!(lesson.join("1 - Welcome.mp4").is_file(), "video moved into lesson folder");
    assert!(lesson.join("1 - Welcome.srt").is_file(), "matching subtitle moved too");
    assert!(!m.course.join(SRC).join("1 - Welcome.mp4").exists(), "course copy is gone");
    assert!(lesson.join("notes.md").is_file());
    assert_eq!(m.status_of("s01-l001"), "in_progress");
    let readme = fs::read_to_string(m.repo.join(SECTION).join("README.md")).unwrap();
    assert!(readme.contains("Welcome \\| Intro"), "pipes escaped in the lesson table");

    let files = m.remote_files();
    assert!(files.contains("001-welcome/notes.md"));
    assert!(files.lines().any(|f| f == "STATUS.md"), "Setup commits STATUS.md:\n{files}");
    let st = fs::read_to_string(m.repo.join("STATUS.md")).unwrap();
    assert!(st.contains("## In progress") && st.contains("S1 · 001 - Welcome | Intro"), "{st}");
    assert!(!files.contains(".mp4") && !files.contains(".srt"), "media never reaches the remote:\n{files}");

    // Setup is idempotent: nothing new to commit or push.
    let again = run_setup(&m.ctx(), &Rec::default(), "s01-l001");
    assert!(again.ok && again.commits.is_empty() && again.push == "none", "{again:?}");

    // The user's work, then Done.
    fs::write(lesson.join("scratch.js"), "console.log('hi')\n").unwrap();
    let p = done_preview(&m.repo, "s01-l001").unwrap();
    assert!(p.blocked.is_empty() && !p.only_progress, "{p:?}");
    let rec = Rec::default();
    let d = run_done(&m.ctx(), &rec, "s01-l001", "Nihil: Learned the welcome", "What I took away.");
    assert!(d.ok, "{:?}\n{}", d.error, rec.dump());
    assert_eq!(d.commits, vec!["Nihil: Learned the welcome".to_string()]);
    assert_eq!(d.push, "pushed");
    assert_eq!(m.status_of("s01-l001"), "done");

    let subjects = m.remote_subjects();
    assert_eq!(
        subjects,
        vec![
            "Nihil: Learned the welcome",
            "Festina Lente: Setup Section 1 Lesson 1 - Welcome | Intro",
            "Festina Lente: Started Section 1 - Getting Started",
            "init"
        ]
    );
    let body = git(&m.repo, &["log", "-1", "--format=%b"]);
    assert_eq!(body.trim(), "What I took away.");
    // Only progress.json, STATUS.md + the section folder were committed.
    let changed = git(&m.repo, &["show", "--name-only", "--format=", "HEAD"]);
    assert!(changed.lines().any(|l| l == "STATUS.md"), "{changed}");
    assert!(
        changed.lines().all(|l| l == "progress.json" || l == "STATUS.md" || l.starts_with(SECTION)),
        "{changed}"
    );
    // STATUS.md carries the lesson as completed and the Done note being committed.
    let st = git(&m.repo, &["show", "HEAD:STATUS.md"]);
    assert!(st.contains(r"| S1 · 001 | Welcome \| Intro |"), "completed table:\n{st}");
    assert!(st.contains("**Nihil: Learned the welcome**") && st.contains("> What I took away."), "{st}");
    assert!(st.contains("## Study log") && st.contains("| 1 | 5 min |"), "{st}");
    assert!(git(&m.repo, &["status", "--porcelain"]).trim().is_empty(), "worktree clean after Done");
}

#[test]
fn learning_log_rides_along_with_the_next_done() {
    let m = Mock::new("learnlog");
    assert!(run_setup(&m.ctx(), &Rec::default(), "s01-l001").ok);
    fs::write(m.repo.join("LEARNING_LOG.md"), "# Learning log\n\n## 2026-11-29\n- first entry\n").unwrap();
    let p = done_preview(&m.repo, "s01-l001").unwrap();
    assert!(p.paths.iter().any(|x| x.path == "LEARNING_LOG.md") && !p.only_progress, "{p:?}");
    let d = run_done(&m.ctx(), &Rec::default(), "s01-l001", "S1 · 001 - Welcome", "");
    assert!(d.ok, "{d:?}");
    let changed = git(&m.repo, &["show", "--name-only", "--format=", "HEAD"]);
    assert!(changed.lines().any(|l| l == "LEARNING_LOG.md"), "{changed}");
    assert!(m.remote_files().lines().any(|f| f == "LEARNING_LOG.md"));
    // Other root files never ride along.
    fs::write(m.repo.join("OTHER.md"), "x\n").unwrap();
    assert!(run_setup(&m.ctx(), &Rec::default(), "s01-l002").ok);
    assert!(!m.remote_files().contains("OTHER.md"));
}

#[test]
fn article_html_goes_to_local_and_stays_uncommitted() {
    let m = Mock::new("article");
    let r = run_setup(&m.ctx(), &Rec::default(), "s01-l002");
    assert!(r.ok, "{r:?}");
    let html = m.repo.join(SECTION).join("002-read-me/_local/2 - Read me.html");
    assert!(html.is_file());
    assert!(!m.remote_files().contains("_local"), "_local/ is gitignored");
}

#[test]
fn starter_zip_is_extracted_and_continued_project_commits_with_later_lesson() {
    let m = Mock::new("starter");
    let rec = Rec::default();
    let r = run_setup(&m.ctx(), &rec, "s01-l003");
    assert!(r.ok, "{:?}\n{}", r.error, rec.dump());
    let code = m.repo.join(SECTION).join("003-starter/code");
    assert!(code.join("package.json").is_file() && code.join("src/App.jsx").is_file(), "{}", rec.dump());
    assert!(!code.join("__MACOSX").exists());
    let res = m.course.join(SRC).join("Resources and Links");
    assert!(!res.join("3 - 01-starting-project.zip").exists(), "starter zip removed after extraction");
    assert!(res.join("3 - old-videos.zip").is_file(), "video archives are never touched");
    assert!(m.remote_files().contains("003-starter/code/src/App.jsx"));

    let rec = Rec::default();
    let r = run_setup(&m.ctx(), &rec, "s01-l004");
    assert!(r.ok, "{r:?}");
    assert!(rec.has("starter skipped continues"), "{}", rec.dump());

    // Editing the earlier lesson's project lands in lesson 4's Done commit.
    fs::write(code.join("src/App.jsx"), "export default function App() { return 4 }\n").unwrap();
    let d = run_done(&m.ctx(), &Rec::default(), "s01-l004", "Continued the project", "");
    assert!(d.ok, "{d:?}");
    let changed = git(&m.repo, &["show", "--name-only", "--format=", "HEAD"]);
    assert!(changed.contains("003-starter/code/src/App.jsx"), "{changed}");
}

#[test]
fn offline_push_keeps_commit_local_then_retry_pushes() {
    let m = Mock::new("offline");
    git(&m.repo, &["remote", "set-url", "origin", &fwd(&m.root.join("missing.git"))]);
    let rec = Rec::default();
    let r = run_setup(&m.ctx(), &rec, "s01-l002");
    assert!(r.ok, "an unreachable remote is not a failure: {r:?}");
    assert_eq!(r.push, "local");
    assert!(r.push_message.is_some());
    assert_eq!(Git::new(&m.repo).pending("main"), 2);
    assert_eq!(m.remote_subjects(), vec!["init"]);

    git(&m.repo, &["remote", "set-url", "origin", &fwd(&m.remote)]);
    let rp = retry_push(&m.ctx(), &Rec::default());
    assert!(rp.ok && rp.push == "pushed", "{rp:?}");
    assert_eq!(Git::new(&m.repo).pending("main"), 0);
    assert_eq!(m.remote_subjects().len(), 3);
}

#[test]
fn auto_push_off_leaves_commits_pending() {
    let m = Mock::new("nopush");
    let ctx = Ctx { auto_push: false, ..m.ctx() };
    let r = run_setup(&ctx, &Rec::default(), "s01-l001");
    assert!(r.ok && r.push == "local", "{r:?}");
    assert_eq!(m.remote_subjects(), vec!["init"]);
}

#[test]
fn rejected_push_rebases_onto_new_remote_commits() {
    let m = Mock::new("nonff");
    let other = m.root.join("other");
    git(&m.root, &["clone", "-q", &fwd(&m.remote), &fwd(&other)]);
    git(&other, &["config", "--local", "user.name", "Other"]);
    git(&other, &["config", "--local", "user.email", "other@example.invalid"]);
    git(&other, &["config", "--local", "commit.gpgsign", "false"]);
    fs::write(other.join("ELSEWHERE.md"), "edited on another machine\n").unwrap();
    git(&other, &["add", "--", "ELSEWHERE.md"]);
    git(&other, &["commit", "-q", "-m", "Nihil: Edited elsewhere"]);
    git(&other, &["push", "-q", "origin", "main"]);

    let rec = Rec::default();
    let r = run_setup(&m.ctx(), &rec, "s01-l001");
    assert!(r.ok && r.push == "pushed", "{r:?}\n{}", rec.dump());
    let subjects = m.remote_subjects();
    assert_eq!(subjects.len(), 4, "{subjects:?}");
    assert!(subjects.contains(&"Nihil: Edited elsewhere".to_string()));
    assert!(m.repo.join("ELSEWHERE.md").is_file());
}

#[test]
fn guard_blocks_big_and_media_files_and_restores_status() {
    let m = Mock::new("guard");
    assert!(run_setup(&m.ctx(), &Rec::default(), "s01-l001").ok);
    let lesson = m.repo.join(SECTION).join("001-welcome");

    // A file over the size limit.
    let big = lesson.join("dump.bin");
    fs::File::create(&big).unwrap().set_len(git::MAX_FILE_BYTES + 1).unwrap();
    let p = done_preview(&m.repo, "s01-l001").unwrap();
    assert!(p.blocked.iter().any(|b| b.contains("dump.bin")), "{p:?}");
    let d = run_done(&m.ctx(), &Rec::default(), "s01-l001", "Too big", "");
    assert!(!d.ok && d.error.as_deref().unwrap_or("").contains("50 MB"), "{d:?}");
    assert_eq!(m.status_of("s01-l001"), "in_progress", "progress untouched when the guard blocks");
    fs::remove_file(&big).unwrap();

    // A video force-staged past .gitignore is caught by the preview/guard step...
    let video = format!("{SECTION}/001-welcome/1 - Welcome.mp4");
    git(&m.repo, &["add", "-f", "--", &video]);
    let d = run_done(&m.ctx(), &Rec::default(), "s01-l001", "Sneaky", "");
    assert!(!d.ok && d.error.as_deref().unwrap_or("").contains("never committed"), "{d:?}");
    assert_eq!(m.status_of("s01-l001"), "in_progress");
    // ...and by commit_paths itself, which also unstages what it refused.
    let e = Git::new(&m.repo).commit_paths(&[SECTION], &[SECTION], "x", None).unwrap_err();
    assert!(e.contains("never committed"), "{e}");
    let staged = git(&m.repo, &["diff", "--cached", "--name-only"]);
    assert!(staged.trim().is_empty(), "guard unstaged everything: {staged}");

    // A commit that fails after progress.json was updated (here: a failing pre-commit hook)
    // rolls the lesson's status back.
    let hooks = m.root.join("hooks");
    fs::create_dir_all(&hooks).unwrap();
    fs::write(hooks.join("pre-commit"), "#!/bin/sh\necho hook says no >&2\nexit 1\n").unwrap();
    git(&m.repo, &["config", "--local", "core.hooksPath", &fwd(&hooks)]);
    fs::write(lesson.join("work.js"), "1\n").unwrap();
    let d = run_done(&m.ctx(), &Rec::default(), "s01-l001", "Hook rejects", "");
    assert!(!d.ok, "{d:?}");
    assert_eq!(m.status_of("s01-l001"), "in_progress", "status rolled back after a failed commit");
    assert_eq!(m.remote_subjects().len(), 3);
    let st = fs::read_to_string(m.repo.join("STATUS.md")).unwrap();
    assert!(!st.contains("Hook rejects") && st.contains("## In progress"), "STATUS.md restored:\n{st}");
    assert!(git(&m.repo, &["diff", "--", "STATUS.md"]).trim().is_empty(), "STATUS.md matches the last commit");
}

#[test]
fn course_check_counts_sections_and_videos() {
    let m = Mock::new("check");
    let doc = progress::load(&m.repo).unwrap();
    let c = check_course(&doc, &m.repo, &m.course, true);
    assert!(c.ok && c.sections_found == 1 && c.videos_total == 3 && c.videos_found == 3 && c.videos_moved == 0, "{c:?}");
    run_setup(&m.ctx(), &Rec::default(), "s01-l001");
    let c = check_course(&doc, &m.repo, &m.course, true);
    assert_eq!((c.videos_found, c.videos_moved), (3, 1));
    assert!(!check_course(&doc, &m.repo, &m.root.join("nope"), true).ok);
    assert_eq!(existing_dirs(&doc, &m.repo), vec![SECTION.to_string(), format!("{SECTION}/001-welcome")]);
}

/// Network: downloads one real starter zip from the public resources repo into a temp dir.
/// Run with `cargo test -- --ignored remote_zip`.
#[test]
#[ignore]
fn remote_zip_downloads_and_extracts() {
    let t = temp_dir("remote-zip");
    let st = progress::Starter {
        kind: "remote-zip".into(),
        file: None,
        url: None,
        raw_url: Some("https://raw.githubusercontent.com/academind/react-complete-guide-course-resources/main/attachments/03%20React%20Essentials/01-starting-project.zip".into()),
        template: None,
    };
    let code = t.join("code");
    let r = starter::prepare(&st, None, &code, &|_, l| println!("{l}")).unwrap();
    assert!(matches!(r, starter::Outcome::Done(_)));
    assert!(code.join("package.json").is_file());
    fs::remove_dir_all(&t).unwrap();
}

/// Network + npm: scaffolds a Vite React app into a temp dir.
/// Run with `cargo test -- --ignored scaffold`.
#[test]
#[ignore]
fn scaffold_vite_react() {
    let t = temp_dir("scaffold");
    let code = t.join("lesson/code");
    starter::scaffold("vite-react", &code, &|_, l| println!("{l}")).unwrap();
    assert!(code.join("package.json").is_file());
    assert!(code.join("src").is_dir());
    fs::remove_dir_all(&t).unwrap();
}

/// Writes the real repo's STATUS.md from its progress.json + git log. Writes that one file only,
/// commits nothing. Run with `cargo test -- --ignored write_real_status`.
#[test]
#[ignore]
fn write_real_status_md() {
    let repo = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let repo = repo.canonicalize().unwrap();
    super::status::refresh(&repo, "main", None).unwrap();
    println!("{}", fs::read_to_string(repo.join("STATUS.md")).unwrap());
}
