//! Git plumbing. Every call is `git -C <repo>` with literal pathspecs and prompts disabled,
//! so a missing credential can never hang the app waiting for input.

use crate::fsops::has_ext;
use crate::proc::{self, Out};
use serde::Serialize;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::process::Command;

pub const BLOCKED_EXT: &[&str] = &["mp4", "mkv", "webm", "mov", "avi", "m4v", "srt", "vtt", "zip"];
pub const MAX_FILE_BYTES: u64 = 50 * 1024 * 1024;

#[derive(Debug, Clone)]
pub struct Git {
    pub repo: PathBuf,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CommitEntry {
    pub sha: String,
    pub date: String,
    pub subject: String,
    pub body: String,
    pub pushed: bool,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Push {
    Pushed,
    /// Commit is safe locally; the push will be retried (offline, auto-push off...).
    Local(String),
    /// Push was refused for a reason a retry won't fix by itself (auth, rebase conflict).
    Failed(String),
}

impl Git {
    pub fn new(repo: impl Into<PathBuf>) -> Self {
        Git { repo: repo.into() }
    }

    pub fn cmd(&self) -> Command {
        let mut c = Command::new("git");
        c.arg("-C")
            .arg(&self.repo)
            .args(["-c", "core.quotepath=false", "-c", "color.ui=never"])
            .env("GIT_LITERAL_PATHSPECS", "1")
            .env("GIT_TERMINAL_PROMPT", "0")
            .env("GCM_INTERACTIVE", "never")
            .env("LC_ALL", "C");
        c
    }

    pub fn run(&self, args: &[&str]) -> Result<Out, String> {
        proc::run(self.cmd().args(args))
    }

    /// Run and fail with git's own message on a non-zero exit.
    pub fn ok(&self, args: &[&str]) -> Result<String, String> {
        let o = self.run(args)?;
        if o.ok() {
            Ok(o.stdout)
        } else {
            Err(format!("git {} failed: {}", args.first().unwrap_or(&""), o.text()))
        }
    }

    fn with_paths<'a>(args: &[&'a str], paths: &[&'a str]) -> Vec<&'a str> {
        let mut v = args.to_vec();
        v.push("--");
        v.extend_from_slice(paths);
        v
    }

    pub fn branch(&self) -> Result<String, String> {
        Ok(self.ok(&["rev-parse", "--abbrev-ref", "HEAD"])?.trim().to_string())
    }

    pub fn config_local(&self, key: &str) -> Option<String> {
        self.run(&["config", "--local", "--get", key])
            .ok()
            .filter(Out::ok)
            .map(|o| o.stdout.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    pub fn config_local_all(&self, key: &str) -> Vec<String> {
        self.run(&["config", "--local", "--get-all", key])
            .ok()
            .filter(Out::ok)
            .map(|o| o.stdout.lines().map(str::to_string).collect())
            .unwrap_or_default()
    }

    /// `git status` entries (status code, path) under the given pathspecs, untracked files included.
    pub fn status(&self, paths: &[&str]) -> Result<Vec<(String, String)>, String> {
        let out = self.ok(&Self::with_paths(&["status", "--porcelain=v1", "-z", "--untracked-files=all"], paths))?;
        let mut it = out.split('\0').filter(|s| !s.is_empty());
        let mut v = Vec::new();
        while let Some(entry) = it.next() {
            if entry.len() < 4 {
                continue;
            }
            let (code, path) = entry.split_at(3);
            let code = code.trim().to_string();
            if code.contains('R') || code.contains('C') {
                it.next(); // original path of a rename/copy
            }
            v.push((code, path.to_string()));
        }
        Ok(v)
    }

    /// Check what is staged under `paths` before it is committed.
    /// `allowed` are repo-relative prefixes (dirs) or exact files.
    pub fn guard_staged(&self, paths: &[&str], allowed: &[&str]) -> Result<(), Vec<String>> {
        let out = self
            .ok(&Self::with_paths(&["diff", "--cached", "--name-status", "-z", "--no-renames"], paths))
            .map_err(|e| vec![e])?;
        let mut problems = Vec::new();
        let mut it = out.split('\0').filter(|s| !s.is_empty());
        while let Some(status) = it.next() {
            let Some(path) = it.next() else { break };
            if status.starts_with('D') {
                continue;
            }
            problems.extend(check_path(&self.repo, path, allowed));
        }
        if problems.is_empty() {
            Ok(())
        } else {
            Err(problems)
        }
    }

    /// Stage exactly `paths`, guard them, and commit only them.
    /// Returns the new commit sha, or None when there was nothing to commit.
    pub fn commit_paths(
        &self,
        paths: &[&str],
        allowed: &[&str],
        title: &str,
        body: Option<&str>,
    ) -> Result<Option<String>, String> {
        self.ok(&Self::with_paths(&["add"], paths))?;
        let staged = self.run(&Self::with_paths(&["diff", "--cached", "--quiet"], paths))?;
        if staged.code == Some(0) {
            return Ok(None);
        }
        if let Err(problems) = self.guard_staged(paths, allowed) {
            let _ = self.run(&Self::with_paths(&["reset", "-q"], paths));
            return Err(format!("Commit blocked by the safety guard:\n{}", problems.join("\n")));
        }
        let mut args = vec!["commit", "-q", "-m", title];
        if let Some(b) = body.map(str::trim).filter(|b| !b.is_empty()) {
            args.extend(["-m", b]);
        }
        let args = Self::with_paths(&args, paths);
        if let Err(e) = self.ok(&args) {
            let _ = self.run(&Self::with_paths(&["reset", "-q"], paths));
            return Err(e);
        }
        Ok(Some(self.ok(&["rev-parse", "HEAD"])?.trim().to_string()))
    }

    pub fn pending(&self, branch: &str) -> u32 {
        let range = format!("origin/{branch}..HEAD");
        let o = self
            .run(&["rev-list", "--count", &range])
            .ok()
            .filter(Out::ok)
            .or_else(|| self.run(&["rev-list", "--count", "HEAD"]).ok().filter(Out::ok));
        o.and_then(|o| o.stdout.trim().parse().ok()).unwrap_or(0)
    }

    fn unpushed(&self, branch: &str) -> Option<HashSet<String>> {
        let range = format!("origin/{branch}..HEAD");
        let o = self.run(&["rev-list", &range]).ok().filter(Out::ok)?;
        Some(o.stdout.lines().map(str::to_string).collect())
    }

    pub fn log(&self, branch: &str, limit: usize) -> Result<Vec<CommitEntry>, String> {
        let n = (limit * 3).max(30).to_string();
        let o = self.run(&["log", "-n", &n, "--format=%H%x1f%aI%x1f%s%x1f%b%x1e"])?;
        if !o.ok() {
            // A repo without commits has no log; that's not an error for the UI.
            if o.stderr.contains("does not have any commits") {
                return Ok(vec![]);
            }
            return Err(o.text());
        }
        let unpushed = self.unpushed(branch);
        let mut v = Vec::new();
        for rec in o.stdout.split('\x1e') {
            let f: Vec<&str> = rec.trim_start_matches(['\n', '\r']).splitn(4, '\x1f').collect();
            if f.len() < 4 {
                continue;
            }
            let subject = f[2].to_string();
            if !(subject.starts_with("Festina Lente:") || subject.starts_with("Nihil:")) {
                continue;
            }
            v.push(CommitEntry {
                sha: f[0].to_string(),
                date: f[1].to_string(),
                body: strip_trailers(f[3]),
                pushed: unpushed.as_ref().map_or(false, |u| !u.contains(f[0])),
                subject,
            });
            if v.len() >= limit {
                break;
            }
        }
        Ok(v)
    }

    /// Push the branch. One automatic `pull --rebase` on a non-fast-forward rejection.
    pub fn push(&self, branch: &str, log: &dyn Fn(bool, &str)) -> Push {
        let first = match self.push_once(branch, log) {
            Ok(()) => return Push::Pushed,
            Err(o) => o,
        };
        let msg = first.text();
        if is_auth_error(&msg) {
            return Push::Failed(self.auth_message(&msg));
        }
        if is_rejected(&msg) {
            log(false, "Remote has new commits: rebasing local commits onto origin…");
            let pull = proc::run_streaming(
                self.cmd().args(["pull", "--rebase", "--autostash", "origin", branch]),
                log,
            );
            let pulled = matches!(&pull, Ok(o) if o.ok());
            if !pulled {
                let _ = self.run(&["rebase", "--abort"]);
                let detail = pull.map(|o| o.text()).unwrap_or_else(|e| e);
                return Push::Failed(format!(
                    "origin/{branch} moved and the automatic rebase failed; your commit is kept locally. Resolve with `git pull --rebase` in the repo.\n{}",
                    last_lines(&detail, 6)
                ));
            }
            return match self.push_once(branch, log) {
                Ok(()) => Push::Pushed,
                Err(o) if is_auth_error(&o.text()) => Push::Failed(self.auth_message(&o.text())),
                Err(o) => Push::Local(format!("Push failed after rebase: {}", last_lines(&o.text(), 4))),
            };
        }
        Push::Local(format!("Push failed, commit kept locally: {}", last_lines(&msg, 4)))
    }

    fn push_once(&self, branch: &str, log: &dyn Fn(bool, &str)) -> Result<(), Out> {
        let o = proc::run_streaming(self.cmd().args(["push", "origin", branch]), log)
            .unwrap_or_else(|e| Out { code: None, stdout: String::new(), stderr: e });
        if o.ok() {
            Ok(())
        } else {
            Err(o)
        }
    }

    fn auth_message(&self, raw: &str) -> String {
        let who = self.credential_user().unwrap_or_else(|| "no account".into());
        format!(
            "GitHub refused the push (authentication/permission). The repo's credential resolved to: {who}. Check Settings → Git → Check push identity.\n{}",
            last_lines(raw, 3)
        )
    }

    /// Which username `git credential fill` resolves for github.com. The password is discarded.
    pub fn credential_user(&self) -> Option<String> {
        let o = proc::run_input(self.cmd().args(["credential", "fill"]), "protocol=https\nhost=github.com\n\n").ok()?;
        if !o.ok() {
            return None;
        }
        o.stdout.lines().find_map(|l| l.strip_prefix("username=").map(str::to_string))
    }
}

/// Per-path checks shared by the commit guard and the Done preview.
pub fn check_path(repo: &Path, path: &str, allowed: &[&str]) -> Vec<String> {
    let mut problems = Vec::new();
    let p = Path::new(path);
    if has_ext(p, BLOCKED_EXT) {
        problems.push(format!("{path}: media/archive files are never committed"));
    }
    let inside = allowed.iter().any(|a| {
        let a = a.trim_end_matches('/');
        path == a || path.starts_with(&format!("{a}/"))
    });
    if !inside {
        problems.push(format!("{path}: outside the folders this action may commit"));
    }
    if let Ok(m) = std::fs::metadata(repo.join(path)) {
        if m.len() >= MAX_FILE_BYTES {
            problems.push(format!("{path}: {} MB is over the 50 MB limit", m.len() / (1024 * 1024)));
        }
    }
    problems
}

fn strip_trailers(body: &str) -> String {
    body.lines()
        .filter(|l| !l.starts_with("Co-Authored-By:"))
        .collect::<Vec<_>>()
        .join("\n")
        .trim()
        .to_string()
}

fn is_rejected(msg: &str) -> bool {
    msg.contains("[rejected]") || msg.contains("non-fast-forward") || msg.contains("fetch first")
}

fn is_auth_error(msg: &str) -> bool {
    ["403", "Authentication failed", "Permission to", "could not read Username", "Invalid username or token"]
        .iter()
        .any(|k| msg.contains(k))
}

fn last_lines(s: &str, n: usize) -> String {
    let lines: Vec<&str> = s.lines().filter(|l| !l.trim().is_empty()).collect();
    lines[lines.len().saturating_sub(n)..].join("\n")
}

// ---------- Push identity ----------

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IdentityReport {
    pub local_name: Option<String>,
    pub local_email: Option<String>,
    pub owner: String,
    pub helper_configured: bool,
    pub credential_user: Option<String>,
    pub gh_token_ok: bool,
    pub can_push: Option<bool>,
    pub notes: Vec<String>,
}

const HELPER_KEY: &str = "credential.https://github.com.helper";
const USERNAME_KEY: &str = "credential.https://github.com.username";

fn gh_token(owner: &str) -> Option<String> {
    let o = proc::run(Command::new(proc::gh_path()).args(["auth", "token", "--user", owner])).ok()?;
    let t = o.stdout.trim().to_string();
    (o.ok() && !t.is_empty()).then_some(t)
}

fn gh_api(token: &str, path: &str, jq: &str) -> Option<String> {
    let o = proc::run(Command::new(proc::gh_path()).args(["api", path, "--jq", jq]).env("GH_TOKEN", token)).ok()?;
    o.ok().then(|| o.stdout.trim().to_string())
}

pub fn identity(git: &Git, repo_slug: &str) -> IdentityReport {
    let owner = repo_slug.split('/').next().unwrap_or(repo_slug).to_string();
    let helpers = git.config_local_all(HELPER_KEY);
    let helper_configured = helpers.iter().any(|h| h.contains("auth token --user"));
    let local_name = git.config_local("user.name");
    let local_email = git.config_local("user.email");
    let credential_user = git.credential_user();
    let token = gh_token(&owner);
    let can_push = token
        .as_deref()
        .and_then(|t| gh_api(t, &format!("repos/{repo_slug}"), ".permissions.push"))
        .map(|s| s == "true");

    let mut notes = Vec::new();
    if local_name.as_deref() != Some(owner.as_str()) {
        notes.push(format!("Repo-local user.name is not {owner}; commits would be authored by someone else."));
    }
    if !helper_configured {
        notes.push("No repo-local credential helper: pushes fall back to the global account.".into());
    }
    if let Some(u) = &credential_user {
        if u != &owner {
            notes.push(format!("git credential resolves to {u}, not {owner}: pushes would be rejected."));
        }
    }
    if token.is_none() {
        notes.push(format!("`gh auth token --user {owner}` failed. Run `gh auth login` for {owner} (no switch needed)."));
    }
    if helper_configured && credential_user.as_deref() == Some(owner.as_str()) && can_push == Some(true) {
        notes.push(format!("Pushes authenticate as {owner} for this repo only. The global gh account is untouched."));
    }
    IdentityReport {
        local_name,
        local_email,
        owner,
        helper_configured,
        credential_user,
        gh_token_ok: token.is_some(),
        can_push,
        notes,
    }
}

/// Write the repo-local credential helper (and author, if unset). Never touches global config.
pub fn configure_push_auth(git: &Git, repo_slug: &str) -> Result<IdentityReport, String> {
    let owner = repo_slug.split('/').next().unwrap_or(repo_slug).to_string();
    let gh = proc::gh_path();
    let helper = format!(
        "!f() {{ test \"$1\" = get || exit 0; echo username={owner}; echo \"password=$('{}' auth token --user {owner})\"; }}; f",
        gh.display()
    );
    let _ = git.run(&["config", "--local", "--unset-all", HELPER_KEY]);
    git.ok(&["config", "--local", "--add", HELPER_KEY, ""])?;
    git.ok(&["config", "--local", "--add", HELPER_KEY, &helper])?;
    git.ok(&["config", "--local", USERNAME_KEY, &owner])?;
    if git.config_local("user.name").is_none() {
        git.ok(&["config", "--local", "user.name", &owner])?;
    }
    if git.config_local("user.email").is_none() {
        if let Some(id) = gh_token(&owner).and_then(|t| gh_api(&t, &format!("users/{owner}"), ".id")) {
            git.ok(&["config", "--local", "user.email", &format!("{id}+{owner}@users.noreply.github.com")])?;
        }
    }
    Ok(identity(git, repo_slug))
}
