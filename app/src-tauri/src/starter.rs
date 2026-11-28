//! Starter projects: local zip from the course folder, remote zip from the official
//! resources repo, a fresh scaffold, or nothing (external sandbox link).

use crate::fsops::{self, dir_nonempty};
use crate::progress::Starter;
use crate::proc;
use std::io::{Cursor, Read};
use std::path::Path;
use std::process::Command;
use std::time::Duration;

const MAX_DOWNLOAD: u64 = 300 * 1024 * 1024;

pub enum Outcome {
    Done(String),
    Skipped(String),
}

/// `course` is None only when the starter does not need the course folder.
pub fn prepare(
    starter: &Starter,
    course_source_dir: Option<&Path>,
    code_dir: &Path,
    log: &dyn Fn(bool, &str),
) -> Result<Outcome, String> {
    if dir_nonempty(code_dir) {
        return Ok(Outcome::Skipped(format!("{} already has files", code_dir.display())));
    }
    match starter.kind.as_str() {
        "local-zip" => {
            let file = starter.file.as_deref().ok_or("local-zip starter has no file")?;
            let src_dir = course_source_dir.ok_or("The course folder is needed for this starter")?;
            let zip = src_dir.join(file);
            if !zip.is_file() {
                return Err(format!("Starter zip not found: {}", zip.display()));
            }
            log(false, &format!("Extracting {}", zip.display()));
            let r = fsops::extract_zip(&zip, code_dir)?;
            describe(&r, log);
            std::fs::remove_file(&zip).map_err(|e| format!("Extracted, but could not delete {}: {e}", zip.display()))?;
            log(false, "Removed the zip from the course folder");
            Ok(Outcome::Done(format!("{} files", r.files)))
        }
        "remote-zip" => {
            let url = starter.raw_url.as_deref().or(starter.url.as_deref()).ok_or("remote-zip starter has no url")?;
            log(false, &format!("Downloading {url}"));
            let bytes = download(url)?;
            log(false, &format!("Downloaded {} KB", bytes.len() / 1024));
            let r = fsops::extract_zip_reader(Cursor::new(bytes), code_dir)?;
            describe(&r, log);
            Ok(Outcome::Done(format!("{} files", r.files)))
        }
        "scaffold" => {
            let template = starter.template.as_deref().unwrap_or("vite-react");
            scaffold(template, code_dir, log)?;
            if !dir_nonempty(code_dir) {
                return Err("The scaffolder finished but created no files".into());
            }
            Ok(Outcome::Done(format!("{template} scaffolded")))
        }
        "external" => Ok(Outcome::Skipped(format!(
            "Starter lives online: {}",
            starter.url.as_deref().unwrap_or("see lesson links")
        ))),
        other => Err(format!("Unknown starter type {other:?}")),
    }
}

fn describe(r: &fsops::ExtractReport, log: &dyn Fn(bool, &str)) {
    let mut s = format!("Extracted {} files", r.files);
    if let Some(root) = &r.flattened {
        s.push_str(&format!(", flattened {root}/"));
    }
    if r.skipped_junk > 0 {
        s.push_str(&format!(", skipped {} macOS/Windows junk entries", r.skipped_junk));
    }
    log(false, &s);
}

pub fn download(url: &str) -> Result<Vec<u8>, String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err(format!("Refusing to download non-http url {url}"));
    }
    let agent = ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout_read(Duration::from_secs(60))
        .user_agent("FestinaLente/0.1")
        .build();
    let resp = agent.get(url).call().map_err(|e| format!("Download failed: {e}"))?;
    let mut bytes = Vec::new();
    resp.into_reader()
        .take(MAX_DOWNLOAD + 1)
        .read_to_end(&mut bytes)
        .map_err(|e| format!("Download interrupted: {e}"))?;
    if bytes.len() as u64 > MAX_DOWNLOAD {
        return Err("Download is larger than 300 MB; refusing".into());
    }
    if !bytes.starts_with(b"PK\x03\x04") {
        return Err("Downloaded file is not a zip (GitHub may have returned an HTML page)".into());
    }
    Ok(bytes)
}

pub fn scaffold(template: &str, code_dir: &Path, log: &dyn Fn(bool, &str)) -> Result<(), String> {
    let parent = code_dir.parent().ok_or("code dir has no parent")?;
    let name = code_dir
        .file_name()
        .ok_or("code dir has no name")?
        .to_string_lossy()
        .into_owned();
    std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    // An empty leftover dir would make some scaffolders prompt; remove it.
    if code_dir.exists() && !dir_nonempty(code_dir) {
        let _ = std::fs::remove_dir(code_dir);
    }
    let args: Vec<String> = match template {
        "vite-react" | "vite-react-ts" => {
            let t = if template == "vite-react" { "react" } else { "react-ts" };
            ["--yes", "create-vite@latest", name.as_str(), "--template", t, "--no-interactive"]
                .map(String::from)
                .to_vec()
        }
        "react-router" => ["--yes", "create-react-router@latest", name.as_str(), "--yes", "--no-install", "--no-git-init"]
            .map(String::from)
            .to_vec(),
        "next" => ["--yes", "create-next-app@latest", name.as_str(), "--yes", "--skip-install", "--disable-git"]
            .map(String::from)
            .to_vec(),
        other => return Err(format!("Unknown scaffold template {other:?}")),
    };
    log(false, &format!("npx {}", args.join(" ")));
    let npx = proc::which("npx.cmd").unwrap_or_else(|| "npx.cmd".into());
    let mut cmd = Command::new(npx);
    cmd.args(&args).current_dir(parent).env("CI", "1").env("npm_config_yes", "true");
    let o = proc::run_streaming(&mut cmd, log)?;
    if !o.ok() {
        return Err(format!("Scaffolding failed (exit {:?})", o.code));
    }
    Ok(())
}
